/**
 * Exercise settings, hooks and client readiness.
 * @module
 */

import { HandlebarsHelpers } from "../src/scripts/handlebars-helpers.js";
import assert from "node:assert/strict";
import test from "node:test";
import { ModuleApi, moduleApi } from "../src/scripts/api.js";
import { onInit } from "../src/scripts/hooks/init.js";
import { onSetup } from "../src/scripts/hooks/setup.js";
import { onReady } from "../src/scripts/hooks/ready.js";
import {
  DEFAULTS,
  HIDDEN_TOKEN_ALPHA,
  MODULE_ID,
  MODULE_PATH,
  MODULE_TITLE,
  translationKey,
} from "../src/scripts/constants.js";
import { WORLD_SETTINGS } from "../src/scripts/settings.js";
import { moduleSocket } from "../src/scripts/socket/module-socket.js";
import { getCustomBorderFormValues } from "../src/scripts/token-border-form.js";
import { getLibWrapper, LibWrapperFallback } from "../src/scripts/lib/libwrapper-shim.js";
import { configureLogging, reportError } from "../src/scripts/logger.js";

function createApiController(openApplication) {
  const api = new ModuleApi({ openApplication, socket: null });
  return {
    api,
    markReady: () => api._markReady(),
    fail: (error) => api._failInitialization(error),
  };
}

test("lifecycle exposes the public API and active socket after services are ready", async (t) => {
  const previousGame = globalThis.game;
  const previousConfig = globalThis.CONFIG;
  const previousFoundry = globalThis.foundry;
  const previousHooks = globalThis.Hooks;
  let phase = "init";
  const registered = [];
  const reads = [];
  const loadedTemplates = [];
  const emitted = [];
  const source = { socket: true, version: "14.0.0" };
  const installedModule = { ...source, toObject: () => ({ ...source }), toJSON: () => ({ ...source }) };
  const user = { id: "current-user", active: true, isGM: false, can: () => true };
  globalThis.game = {
    modules: new Map([[moduleApi.id, installedModule]]),
    user,
    users: new Map([[user.id, user]]),
    settings: {
      registerMenu(namespace, key) {
        assert.equal(phase, "init");
        assert.equal(namespace, MODULE_ID);
        assert.equal(key, "resetDefaults");
      },
      register(namespace, key) {
        assert.equal(phase, "init");
        registered.push({ namespace, key });
      },
      get(namespace, key) {
        if (phase === "init") throw new Error("Settings storage is unavailable during init.");
        reads.push({ namespace, key, phase });
        return false;
      },
    },
  };
  globalThis.CONFIG = { queries: {} };
  globalThis.foundry = {
    applications: {
      api: { DialogV2: class {} },
      handlebars: { loadTemplates: async (templates) => loadedTemplates.push(...templates) },
    },
  };
  const renderHooks = new Map();
  globalThis.Hooks = {
    on: (name, handler) => renderHooks.set(name, handler),
    callAll: (...args) => emitted.push(args),
  };
  t.after(() => {
    moduleSocket.dispose();
    if (previousGame === undefined) delete globalThis.game;
    else globalThis.game = previousGame;
    if (previousConfig === undefined) delete globalThis.CONFIG;
    else globalThis.CONFIG = previousConfig;
    if (previousFoundry === undefined) delete globalThis.foundry;
    else globalThis.foundry = previousFoundry;
    if (previousHooks === undefined) delete globalThis.Hooks;
    else globalThis.Hooks = previousHooks;
    configureLogging({ debug: false });
  });

  onInit();
  assert.equal(installedModule.api, moduleApi);
  assert.ok(installedModule.api instanceof ModuleApi);
  const registeredKeys = registered.map((entry) => entry.key);
  assert.equal(new Set(registeredKeys).size, registeredKeys.length);
  assert.ok(registeredKeys.includes("debug"));
  assert.ok(registeredKeys.includes("enable-default"));
  assert.equal(typeof renderHooks.get("renderSettingsConfig"), "function");
  assert.deepEqual(reads, []);
  assert.equal(moduleApi.ready, false);
  assert.equal(moduleApi.socket.active, false);
  assert.equal(installedModule.socket, true);
  assert.equal(typeof globalThis.CONFIG.queries[`${MODULE_ID}.getStatus`], "function");

  phase = "setup";
  await onSetup();
  assert.deepEqual(reads[0], { namespace: moduleApi.id, key: "debug", phase: "setup" });
  assert.ok(reads.some((read) => read.key === "partyColor"));
  assert.ok(reads.every((read) => read.namespace === moduleApi.id && read.phase === "setup"));

  phase = "ready";
  await onReady();
  assert.equal(await moduleApi.whenReady, moduleApi);
  assert.equal(installedModule.socket, moduleApi.socket);
  assert.equal(installedModule.socket.active, true);
  assert.equal(installedModule.toObject(true).socket, true);
  assert.deepEqual(loadedTemplates, [`${MODULE_PATH}/templates/module-settings.hbs`]);
  assert.deepEqual(emitted, [[`${MODULE_ID}.ready`, moduleApi]]);
  const status = await globalThis.CONFIG.queries[`${MODULE_ID}.getStatus`]({}, { user });
  assert.deepEqual(status, {
    id: MODULE_ID,
    title: MODULE_TITLE,
    version: "14.0.0",
    ready: true,
    status: "ready",
    socketActive: true,
    socketProvider: "foundry",
  });
});

test("the public API waits for initialization and coalesces simultaneous opens", async () => {
  let openCount = 0;
  let completeOpen;
  let signalStarted;
  const started = new Promise((resolve) => {
    signalStarted = resolve;
  });
  const application = { id: "settings" };
  const controller = createApiController(() => {
    openCount += 1;
    signalStarted();
    return new Promise((resolve) => {
      completeOpen = resolve;
    });
  });

  const first = controller.api.open();
  const second = controller.api.openSettings();
  await Promise.resolve();
  assert.equal(openCount, 0);
  assert.equal(controller.api.ready, false);

  controller.markReady();
  controller.markReady();
  assert.equal(await controller.api.whenReady, controller.api);
  await started;
  assert.equal(openCount, 1);
  completeOpen(application);
  assert.deepEqual(await Promise.all([first, second]), [application, application]);
  assert.equal(controller.api.status, "ready");
});

test("error reporting preserves a startup failure even if UI services are unavailable", (t) => {
  const previousGame = globalThis.game;
  const previousUi = globalThis.ui;
  const previousError = console.error;
  const previousWarn = console.warn;
  const logged = [];
  globalThis.game = {
    i18n: {
      format() {
        throw new Error("Localization is unavailable.");
      },
    },
  };
  globalThis.ui = {
    notifications: {
      error() {
        throw new Error("Notifications are unavailable.");
      },
    },
  };
  console.error = (...values) => {
    logged.push(values);
  };
  console.warn = () => {};
  t.after(() => {
    if (previousGame === undefined) delete globalThis.game;
    else globalThis.game = previousGame;
    if (previousUi === undefined) delete globalThis.ui;
    else globalThis.ui = previousUi;
    console.error = previousError;
    console.warn = previousWarn;
  });

  const original = new Error("Registration failed.");
  assert.doesNotThrow(() => reportError("Initialization", original));
  assert.equal(logged[0].at(-1), original);
});

test("an initialization failure rejects waiting callers and cannot become ready", async () => {
  let opened = false;
  const controller = createApiController(() => {
    opened = true;
  });
  const expected = new Error("Template loading failed");
  const waitingOpen = assert.rejects(controller.api.open(), (error) => error === expected);
  const waitingReady = assert.rejects(controller.api.whenReady, (error) => error === expected);

  controller.fail(expected);
  controller.markReady();
  await Promise.all([waitingOpen, waitingReady]);
  assert.equal(controller.api.status, "failed");
  assert.equal(controller.api.error, expected);
  assert.equal(opened, false);
});

test("a window-opening failure can be retried without corrupting readiness", async () => {
  let attempts = 0;
  const application = { id: "recovered" };
  const controller = createApiController(() => {
    attempts += 1;
    if (attempts === 1) throw new Error("Rendering failed");
    return application;
  });
  controller.markReady();

  await assert.rejects(controller.api.open(), /Rendering failed/);
  assert.equal(await controller.api.open(), application);
  assert.equal(attempts, 2);
  assert.equal(controller.api.ready, true);
});

test("the public API reports the installed package version", (t) => {
  const previous = globalThis.game;
  const controller = createApiController(() => {});
  globalThis.game = {
    modules: new Map([[controller.api.id, { version: "2.3.4" }]]),
  };
  t.after(() => {
    if (previous === undefined) delete globalThis.game;
    else globalThis.game = previous;
  });
  assert.equal(controller.api.version, "2.3.4");
});

test("the settings application manages the real client debug setting", async (t) => {
  const previousGame = globalThis.game;
  const previousFoundry = globalThis.foundry;
  let debug = false;
  const writes = [];
  const renders = [];
  class ApplicationV2 {
    async _prepareContext() {
      return { inherited: true };
    }
    async render(options) {
      renders.push(options);
      return this;
    }
  }
  globalThis.foundry = {
    applications: { api: { ApplicationV2, HandlebarsApplicationMixin: (Base) => class extends Base {} } },
  };
  globalThis.game = {
    modules: new Map([[MODULE_ID, { version: "14.0.0", bugs: "https://github.com/example/renamed-module/issues" }]]),
    settings: {
      get(namespace, key) {
        assert.equal(namespace, MODULE_ID);
        assert.equal(key, "debug");
        return debug;
      },
      async set(namespace, key, value) {
        writes.push({ namespace, key, value });
        debug = value;
        return value;
      },
    },
  };
  t.after(() => {
    if (previousGame === undefined) delete globalThis.game;
    else globalThis.game = previousGame;
    if (previousFoundry === undefined) delete globalThis.foundry;
    else globalThis.foundry = previousFoundry;
  });

  const { ModuleSettingsApplication } = await import("../src/scripts/applications/module-settings.js");
  const application = new ModuleSettingsApplication();
  const context = await application._prepareContext({});
  assert.equal(context.inherited, true);
  assert.equal(context.moduleTitle, MODULE_TITLE);
  assert.equal(context.enabled, false);
  assert.equal(context.issueTrackerUrl, "https://github.com/example/renamed-module/issues");
  assert.equal(context.labels.reportIssue, translationKey("Settings.ReportIssue"));
  assert.equal(context.labels.toggle, translationKey("Application.EnableDebug"));
  assert.equal(ModuleSettingsApplication.DEFAULT_OPTIONS.id, `${MODULE_ID}-settings`);
  assert.equal(ModuleSettingsApplication.PARTS.content.template, `${MODULE_PATH}/templates/module-settings.hbs`);

  let prevented = false;
  const button = { disabled: false };
  await ModuleSettingsApplication.toggleDebug.call(application, { preventDefault: () => (prevented = true) }, button);
  assert.equal(prevented, true);
  assert.equal(button.disabled, false);
  assert.deepEqual(writes, [{ namespace: MODULE_ID, key: "debug", value: true }]);
  assert.deepEqual(renders, [{ force: false }]);
  const refreshed = await application._prepareContext({});
  for (const bugs of [undefined, "invalid", "javascript:void(0)"]) {
    globalThis.game.modules.get(MODULE_ID).bugs = bugs;
    assert.equal((await application._prepareContext({})).issueTrackerUrl, null);
  }
  assert.equal(refreshed.enabled, true);
  assert.equal(refreshed.labels.toggle, translationKey("Application.DisableDebug"));
});

test("the fallback preserves method context, arguments, return values, and an inherited method", (t) => {
  const prototype = {
    multiply(value) {
      return this.factor * value;
    },
  };
  const target = Object.assign(Object.create(prototype), { factor: 3 });
  globalThis.__moduleTemplateTest = target;
  t.after(() => {
    delete globalThis.__moduleTemplateTest;
  });

  LibWrapperFallback.register(
    "test",
    "__moduleTemplateTest.multiply",
    function (wrapped, value) {
      assert.equal(this, target);
      return wrapped(value + 1) + 2;
    },
    "WRAPPER",
  );

  assert.equal(target.multiply(2), 11);
  assert.equal(prototype.multiply.call({ factor: 2 }, 2), 4);
});

test("the fallback handles a quoted getter and setter without altering the other accessor", (t) => {
  const target = {
    value: 2,
    get ["sample.value"]() {
      return this.value;
    },
    set ["sample.value"](value) {
      this.value = value;
    },
  };
  globalThis.__moduleTemplateTest = target;
  t.after(() => {
    delete globalThis.__moduleTemplateTest;
  });

  LibWrapperFallback.register(
    "test",
    "__moduleTemplateTest['sample.value']",
    function (wrapped) {
      return wrapped() * 2;
    },
    "WRAPPER",
  );
  LibWrapperFallback.register(
    "test",
    '__moduleTemplateTest["sample.value"]#set',
    function (wrapped, value) {
      return wrapped(value + 1);
    },
    "WRAPPER",
  );

  target["sample.value"] = 4;
  assert.equal(target.value, 5);
  assert.equal(target["sample.value"], 10);
  assert.throws(() => LibWrapperFallback.register("test", "__moduleTemplateTest.missing", () => {}), /missing/);
});

test("real libWrapper is preferred without creating a fallback registration", (t) => {
  const previous = globalThis.libWrapper;
  const real = { is_fallback: false, register() {} };
  globalThis.libWrapper = real;
  t.after(() => {
    if (previous === undefined) delete globalThis.libWrapper;
    else globalThis.libWrapper = previous;
  });

  assert.equal(getLibWrapper(), real);
  delete globalThis.libWrapper;
  assert.equal(getLibWrapper(), LibWrapperFallback);
});

test("template helpers use the module namespace and preserve existing registrations", (t) => {
  const original = globalThis.Handlebars;
  t.after(() => {
    if (original === undefined) delete globalThis.Handlebars;
    else globalThis.Handlebars = original;
  });
  const core = (text) => text;
  const registry = { localize: core };
  globalThis.Handlebars = { helpers: registry, registerHelper: (helpers) => Object.assign(registry, helpers) };
  HandlebarsHelpers.register();
  assert.deepEqual(registry, { localize: core });

  class CustomHelpers extends HandlebarsHelpers {
    static helpers = { localize: (text) => text.toUpperCase() };
  }
  CustomHelpers.register();
  CustomHelpers.register();
  const key = `${MODULE_ID}-localize`;
  assert.equal(registry[key]("hello"), "HELLO");
  assert.equal(registry.localize, core);

  class ConflictingHelpers extends HandlebarsHelpers {
    static helpers = { fresh: core, localize: core };
  }
  assert.throws(() => ConflictingHelpers.register(), /already registered/);
  assert.equal(registry[key], CustomHelpers.helpers.localize);
  assert.equal(Object.hasOwn(registry, `${MODULE_ID}-fresh`), false);
});

class FakeColor {
  constructor(value) {
    this.value = value;
  }

  static fromString(value) {
    return new FakeColor(value);
  }

  valueOf() {
    return 1;
  }
}

/**
 * Install a Foundry environment with stored settings and canvas tokens.
 * @param {import("node:test").TestContext} t
 * @param {{settings?: Record<string, any>, tokens?: any[]}} [options]
 * @returns {{settings: Record<string, any>, writes: Array<{key: string, value: any}>, warnings: string[]}}
 */
function installApiEnvironment(t, { settings: overrides = {}, tokens = [] } = {}) {
  const previous = {
    game: globalThis.game,
    ui: globalThis.ui,
    Color: globalThis.Color,
    CONST: globalThis.CONST,
  };
  const settings = { debug: DEFAULTS.DEBUG };
  for (const definition of WORLD_SETTINGS) {
    settings[definition.key] = definition.default;
  }
  Object.assign(settings, overrides);
  const writes = [];
  const warnings = [];
  globalThis.game = {
    user: { isGM: true },
    i18n: { localize: (value) => value },
    settings: {
      get(namespace, key) {
        assert.equal(namespace, MODULE_ID);
        return settings[key];
      },
      async set(namespace, key, value) {
        assert.equal(namespace, MODULE_ID);
        writes.push({ key, value });
        settings[key] = value;
        return value;
      },
    },
    canvas: { tokens: { placeables: tokens } },
  };
  globalThis.ui = { notifications: { warn: (message) => warnings.push(message) } };
  globalThis.Color = FakeColor;
  globalThis.CONST = { TOKEN_DISPOSITIONS: { HOSTILE: -1, NEUTRAL: 0, FRIENDLY: 1 } };
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  return { settings, writes, warnings };
}

/**
 * Create a token placeable double that stores its module flags in memory.
 * @param {{id?: string, name?: string, hidden?: boolean, disposition?: number, flags?: Record<string, any>}} [options]
 * @returns {{token: any, flags: Record<string, any>}}
 */
function createApiToken({ id = "token-1", name = "Goblin", hidden = false, disposition = 1, flags = {} } = {}) {
  const store = { ...flags };
  const token = {
    id,
    name,
    document: {
      name,
      hidden,
      disposition,
      getFlag: (scope, key) => {
        assert.equal(scope, MODULE_ID);
        return store[key];
      },
      setFlag: async (scope, key, value) => {
        assert.equal(scope, MODULE_ID);
        store[key] = value;
      },
      unsetFlag: async (scope, key) => {
        assert.equal(scope, MODULE_ID);
        delete store[key];
      },
    },
    getFactionEnableBorder: () => store.enableBorder,
    getFactionCustomBorder: () => store.customBorder,
    getFactionCustomColorInt: () => store.customColorInt,
    getFactionCustomColorExt: () => store.customColorExt,
    getFactionCustomFrameOpacity: () => store.customFrameOpacity,
    getFactionCustomBaseOpacity: () => store.customBaseOpacity,
  };
  return { token, flags: store };
}

test("the public API reads and writes every module setting with validation", async (t) => {
  const environment = installApiEnvironment(t);
  const api = new ModuleApi({ socket: null });

  const values = api.getSettings();
  assert.equal(Object.keys(values).length, WORLD_SETTINGS.length + 1);
  assert.equal(values["frame-style"], "flat");
  assert.equal(values["frame-opacity"], 1);
  assert.equal(values.hostileColor, "#E72124");
  assert.equal(values.debug, false);
  assert.equal(api.getSetting("hostileColor"), "#E72124");

  await api.setSetting("frame-style", "beveled");
  await api.setSetting("hostileColor", "#ff0000");
  await api.setSetting("debug", true);
  assert.deepEqual(environment.writes, [
    { key: "frame-style", value: "beveled" },
    { key: "hostileColor", value: "#ff0000" },
    { key: "debug", value: true },
  ]);
  assert.equal(api.getSetting("frame-style"), "beveled");

  assert.throws(() => api.getSetting("unknown"), /Unknown setting 'unknown'/);
  assert.throws(() => api.getSetting(""), /non-empty string/);
  await assert.rejects(api.setSetting("unknown", true), /Unknown setting 'unknown'/);
  await assert.rejects(api.setSetting("enable-default", "yes"), /must be a boolean/);
  await assert.rejects(api.setSetting("frame-opacity", 1.5), /between 0 and 1/);
  await assert.rejects(api.setSetting("frame-opacity", "0.5"), /must be a number/);
  await assert.rejects(api.setSetting("frame-style", "neon"), /must be one of: flat, beveled/);
  await assert.rejects(api.setSetting("hostileColor", "red"), /hexadecimal color/);
  await assert.rejects(api.setSetting("removeBorders", 2), /must be a string/);

  await api.setSettings({ "frame-style": "flat", "base-opacity": 0.25 });
  assert.deepEqual(environment.writes.slice(-2), [
    { key: "frame-style", value: "flat" },
    { key: "base-opacity", value: 0.25 },
  ]);
  const written = environment.writes.length;
  await assert.rejects(api.setSettings({ "frame-style": "beveled", "base-opacity": 2 }), /between 0 and 1/);
  assert.equal(environment.writes.length, written);
  await assert.rejects(api.setSettings([]), /object keyed by setting key/);
  await assert.rejects(api.setSettings(null), /object keyed by setting key/);
});

test("the public API reads and writes the custom border of a token", async (t) => {
  const { token, flags } = createApiToken({ name: "Goblin", flags: { enableBorder: true } });
  const environment = installApiEnvironment(t, { tokens: [token] });
  const api = new ModuleApi({ socket: null });

  assert.deepEqual(await api.getTokenCustomBorder("Goblin"), {
    customBorder: false,
    colorInt: null,
    colorExt: null,
    frameOpacity: null,
    baseOpacity: null,
  });

  await api.setTokenCustomBorder("Goblin", {
    customBorder: true,
    colorInt: "#ff0000",
    colorExt: "#000000",
    frameOpacity: 0.75,
    baseOpacity: 0.25,
  });
  assert.deepEqual(flags, {
    enableBorder: true,
    customBorder: true,
    customColorInt: "#ff0000",
    customColorExt: "#000000",
    customFrameOpacity: 0.75,
    customBaseOpacity: 0.25,
  });
  assert.deepEqual(await api.getTokenCustomBorder(token.id), {
    customBorder: true,
    colorInt: "#ff0000",
    colorExt: "#000000",
    frameOpacity: 0.75,
    baseOpacity: 0.25,
  });

  await api.setTokenCustomBorder("Goblin", { colorInt: null, customBorder: false });
  assert.equal(Object.hasOwn(flags, "customColorInt"), false);
  assert.equal(flags.customBorder, false);

  await assert.rejects(api.setTokenCustomBorder("Goblin", { colorInt: "red" }), /hexadecimal color/);
  await assert.rejects(api.setTokenCustomBorder("Goblin", { frameOpacity: 2 }), /between 0 and 1/);
  await assert.rejects(api.setTokenCustomBorder("Goblin", { customBorder: "yes" }), /must be a boolean/);
  await assert.rejects(api.setTokenCustomBorder("Goblin", { unknown: true }), /Unknown custom border option/);
  await assert.rejects(api.setTokenCustomBorder("Goblin", null), /object with custom border values/);
  await assert.rejects(api.setTokenCustomBorder("", { customBorder: true }), /non-empty string/);

  assert.equal(await api.getTokenCustomBorder("Missing"), undefined);
  await api.setTokenCustomBorder("Missing", { customBorder: true });
  assert.equal(environment.warnings.length, 2);
  assert.match(environment.warnings[0], /No token found with reference 'Missing'/);
});

test("the public API reports the effective border style including the hidden token opacity", async (t) => {
  const visible = createApiToken({ id: "visible", name: "Visible" });
  const hidden = createApiToken({
    id: "hidden",
    name: "Hidden",
    hidden: true,
    flags: {
      enableBorder: true,
      customBorder: true,
      customColorInt: "#112233",
      customColorExt: "#445566",
      customFrameOpacity: 0.4,
      customBaseOpacity: 0.2,
    },
  });
  installApiEnvironment(t, { tokens: [visible.token, hidden.token] });
  const api = new ModuleApi({ socket: null });

  assert.equal(api.hiddenTokenAlpha, HIDDEN_TOKEN_ALPHA);
  assert.equal(api.hiddenTokenAlpha, 0.5);

  const visibleStyle = await api.getTokenBorderStyle("Visible");
  assert.equal(visibleStyle.enabled, true);
  assert.equal(visibleStyle.hidden, false);
  assert.equal(visibleStyle.alpha, 1);
  assert.equal(visibleStyle.frameOpacity, 1);
  assert.equal(visibleStyle.baseOpacity, 0.5);
  assert.equal(visibleStyle.customBorder, false);
  assert.equal(visibleStyle.colors.INT.value, "#43DFDF");
  assert.equal(visibleStyle.colors.EX.value, "#000000");

  const hiddenStyle = await api.getTokenBorderStyle("hidden");
  assert.equal(hiddenStyle.enabled, true);
  assert.equal(hiddenStyle.hidden, true);
  assert.equal(hiddenStyle.alpha, 0.5);
  assert.equal(hiddenStyle.frameOpacity, 0.4);
  assert.equal(hiddenStyle.baseOpacity, 0.2);
  assert.equal(hiddenStyle.customBorder, true);
  assert.equal(hiddenStyle.colors.INT.value, "#112233");

  assert.equal(await api.getTokenBorderStyle("Missing"), undefined);
});

test("the token border form shows the effective values of the token", (t) => {
  installApiEnvironment(t);

  const token = createApiToken({ name: "Goblin", disposition: 1 }).token;
  token.actor = null;
  token.isOwner = true;
  token.document.flags = { [MODULE_ID]: {} };

  assert.deepEqual(getCustomBorderFormValues(token.document, token), {
    enableBorder: true,
    customBorder: false,
    colorInt: "#43DFDF",
    colorExt: "#000000",
    frameOpacity: 1,
    baseOpacity: 0.5,
  });

  const custom = createApiToken({
    name: "Goblin",
    disposition: 1,
    flags: {
      enableBorder: false,
      customBorder: true,
      customColorInt: "#112233",
      customColorExt: "#445566",
      customFrameOpacity: 0.4,
      customBaseOpacity: 0.2,
    },
  }).token;
  custom.actor = null;
  custom.isOwner = true;
  custom.document.flags = {
    [MODULE_ID]: {
      enableBorder: false,
      customBorder: true,
      customColorInt: "#112233",
      customColorExt: "#445566",
      customFrameOpacity: 0.4,
      customBaseOpacity: 0.2,
    },
  };

  assert.deepEqual(getCustomBorderFormValues(custom.document, custom), {
    enableBorder: false,
    customBorder: true,
    colorInt: "#112233",
    colorExt: "#445566",
    frameOpacity: 0.4,
    baseOpacity: 0.2,
  });

  assert.deepEqual(getCustomBorderFormValues({ flags: {} }, null), {
    enableBorder: true,
    customBorder: false,
    colorInt: "#E72124",
    colorExt: "#000000",
    frameOpacity: 1,
    baseOpacity: 0.5,
  });
});
