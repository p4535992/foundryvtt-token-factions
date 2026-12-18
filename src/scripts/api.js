/**
 * Expose the client API and track its initialization.
 * @module
 */

/** @import { LifecycleStatus, ModuleStatus, SettingsView, TokenBorderStyle, TokenCustomBorder } from "./types.js" */

import { FLAGS, getModuleVersion, HIDDEN_TOKEN_ALPHA, MODULE_ID, MODULE_TITLE } from "./constants.js";
import { logger } from "./logger.js";
import { isStringEquals } from "./lib/lib.js";
import { colorBorderFaction, getBaseOpacity, getFrameOpacity } from "./render.js";
import { ModuleSettings, SETTING_KEYS, WORLD_SETTINGS, getSettingDefinition } from "./settings.js";
import { moduleSocket } from "./socket/module-socket.js";

/**
 * Expose module readiness, configuration and the query service.
 */
export class ModuleApi {
  #status = "initializing";
  #error = null;
  #whenReady;
  #resolveReady;
  #rejectReady;
  #opening = null;
  #openApplication;
  #socket;

  /**
   * Create the lifecycle controller and its readiness promise.
   * @param {{openApplication?: () => Promise<SettingsView>, socket?: typeof moduleSocket}} [options]
   */
  constructor({ openApplication = openModuleSettings, socket = moduleSocket } = {}) {
    this.#openApplication = openApplication;
    this.#socket = socket;
    this.#whenReady = new Promise((resolve, reject) => {
      this.#resolveReady = resolve;
      this.#rejectReady = reject;
    });
    // Startup reports failures even when no external consumer is waiting yet.
    void this.#whenReady.catch(() => {});
  }

  /**
   * Foundry package identifier.
   * @returns {string}
   */
  get id() {
    return MODULE_ID;
  }

  /**
   * Display title of the installed module.
   * @returns {string}
   */
  get title() {
    return MODULE_TITLE;
  }

  /**
   * Installed manifest version.
   * @returns {string}
   */
  get version() {
    return getModuleVersion();
  }

  /**
   * Whether initialization completed successfully.
   * @returns {boolean}
   */
  get ready() {
    return this.#status === "ready";
  }

  /**
   * Current lifecycle state.
   * @returns {LifecycleStatus}
   */
  get status() {
    return this.#status;
  }

  /**
   * Startup error recorded when initialization failed.
   * @returns {Error | null}
   */
  get error() {
    return this.#error;
  }

  /**
   * Wait for this API instance, or reject with its startup error.
   * @returns {Promise<this>}
   */
  get whenReady() {
    return this.#whenReady;
  }

  /**
   * The shared native Foundry query service.
   * @returns {typeof moduleSocket}
   */
  get socket() {
    return this.#socket;
  }

  /**
   * Opacity of the faction border of a token hidden from the players.
   * @returns {number}
   */
  get hiddenTokenAlpha() {
    return HIDDEN_TOKEN_ALPHA;
  }

  /**
   * Read serializable diagnostics for this client.
   * @returns {ModuleStatus}
   */
  getStatus() {
    return {
      id: this.id,
      title: this.title,
      version: this.version,
      ready: this.ready,
      status: this.status,
      socketActive: this.#socket?.active ?? false,
      socketProvider: this.#socket?.active ? this.#socket.provider : null,
    };
  }

  /**
   * Render the client settings window, sharing any pending render.
   * @returns {Promise<SettingsView>}
   */
  async open() {
    await this.#whenReady;
    this.#opening ??= Promise.resolve().then(this.#openApplication);
    const operation = this.#opening;
    try {
      return await operation;
    } finally {
      if (this.#opening === operation) this.#opening = null;
    }
  }

  /**
   * Render the client settings window, sharing any pending render.
   * @returns {Promise<SettingsView>}
   */
  openSettings() {
    return this.open();
  }

  /**
   * Read every persisted setting of this client.
   * @returns {Record<string, any>} Setting values keyed by persisted setting key.
   */
  getSettings() {
    const values = {};
    for (const definition of WORLD_SETTINGS) {
      values[definition.key] = game.settings.get(MODULE_ID, definition.key);
    }
    values[SETTING_KEYS.debug] = game.settings.get(MODULE_ID, SETTING_KEYS.debug);
    return values;
  }

  /**
   * Read one persisted setting of this client.
   * @param {string} key - Persisted setting key.
   * @returns {any} Stored setting value.
   */
  getSetting(key) {
    validateSettingKey(key);
    return game.settings.get(MODULE_ID, key);
  }

  /**
   * Write one persisted setting, redrawing the token borders through the setting onChange callback.
   * @param {string} key - Persisted setting key.
   * @param {any} value - Value accepted by the setting type, range and choices.
   * @returns {Promise<void>}
   */
  async setSetting(key, value) {
    validateSettingValue(key, value);
    try {
      await game.settings.set(MODULE_ID, key, value);
      logger.debug("Setting '%s' set to %s", key, value);
    } catch (error) {
      logger.error("Failed to update the setting '%s':", key, error);
      throw error;
    }
  }

  /**
   * Write several persisted settings, validating every entry before the first write.
   * @param {Record<string, any>} changes - Values keyed by persisted setting key.
   * @returns {Promise<void>}
   */
  async setSettings(changes) {
    if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
      throw new TypeError("changes must be an object keyed by setting key");
    }
    const entries = Object.entries(changes);
    for (const [key, value] of entries) {
      validateSettingValue(key, value);
    }
    for (const [key, value] of entries) {
      await this.setSetting(key, value);
    }
  }

  /**
   * Set the faction border flag of a single token.
   * @param {string} tokenIdOrName - Token identifier or token name.
   * @param {boolean} enabled - Whether the faction border is drawn.
   * @returns {Promise<void>}
   */
  async setEnableTokenBorderFaction(tokenIdOrName, enabled) {
    validateTokenId(tokenIdOrName);
    const token = findToken(tokenIdOrName);
    if (!token) {
      warnMissingToken(tokenIdOrName);
      return;
    }
    try {
      await token.document.setFlag(MODULE_ID, FLAGS.FACTION_ENABLE_BORDER, enabled);
      logger.debug("%s faction border for token: %s", enabled ? "Enabled" : "Disabled", token.name);
    } catch (error) {
      logger.error("Failed to update the faction border of token '%s':", tokenIdOrName, error);
      throw error;
    }
  }

  /**
   * Set the faction border flag of several tokens.
   * @param {string[]} tokenIdsOrNames - Token identifiers or token names.
   * @param {boolean} enabled - Whether the faction border is drawn.
   * @returns {Promise<void>}
   */
  async setEnableTokensBorderFaction(tokenIdsOrNames, enabled) {
    if (!Array.isArray(tokenIdsOrNames)) {
      throw new Error("tokenIdsOrNames must be an array");
    }
    const results = await Promise.allSettled(
      tokenIdsOrNames.map((id) => this.setEnableTokenBorderFaction(id, enabled)),
    );
    const failures = results.filter((result) => result.status === "rejected");
    if (failures.length > 0) {
      logger.warn("Failed to update the faction border of %d tokens.", failures.length);
    }
  }

  /**
   * Read whether the faction border is enabled for a token.
   * @param {string} tokenIdOrName - Token identifier or token name.
   * @returns {Promise<boolean>} Flag value, or the module default when the flag is unset.
   */
  async isTokenBorderEnabled(tokenIdOrName) {
    validateTokenId(tokenIdOrName);
    const token = findToken(tokenIdOrName);
    if (!token) {
      warnMissingToken(tokenIdOrName);
      return false;
    }
    try {
      const enableFlag = token.document.getFlag(MODULE_ID, FLAGS.FACTION_ENABLE_BORDER);
      return enableFlag ?? ModuleSettings.getEnableDefault();
    } catch (error) {
      logger.error("Failed to read the faction border of token '%s':", tokenIdOrName, error);
      return false;
    }
  }

  /**
   * Read the faction border colors of a token, preferring its custom colors.
   * @param {string} tokenIdOrName - Token identifier or token name.
   * @returns {Promise<import("./models.js").FactionBorderGraphics | undefined>} Inner and outer colors.
   */
  async getTokenBorderFactionColor(tokenIdOrName) {
    validateTokenId(tokenIdOrName);
    const token = findToken(tokenIdOrName);
    if (!token) {
      warnMissingToken(tokenIdOrName);
      return undefined;
    }
    try {
      if (token.getFactionCustomBorder()) {
        const customColorInt = token.getFactionCustomColorInt();
        const customColorExt = token.getFactionCustomColorExt();
        if (customColorInt && customColorExt) {
          return {
            INT: Color.fromString(customColorInt),
            EX: Color.fromString(customColorExt),
          };
        }
      }
      const borderColor = colorBorderFaction(token);
      if (borderColor && borderColor.INT && borderColor.EX) {
        return borderColor;
      }
      return {
        INT: Color.fromString(ModuleSettings.getHostileColor()),
        EX: Color.fromString(ModuleSettings.getHostileColorEx()),
      };
    } catch (error) {
      logger.error("Error retrieving the faction border colors of token '%s':", tokenIdOrName, error);
      return undefined;
    }
  }

  /**
   * Read the custom border values stored on a token.
   * @param {string} tokenIdOrName - Token identifier or token name.
   * @returns {Promise<TokenCustomBorder | undefined>} Stored values, or undefined for an unknown token.
   */
  async getTokenCustomBorder(tokenIdOrName) {
    validateTokenId(tokenIdOrName);
    const token = findToken(tokenIdOrName);
    if (!token) {
      warnMissingToken(tokenIdOrName);
      return undefined;
    }
    try {
      return {
        customBorder: Boolean(token.getFactionCustomBorder()),
        colorInt: token.getFactionCustomColorInt() ?? null,
        colorExt: token.getFactionCustomColorExt() ?? null,
        frameOpacity: token.getFactionCustomFrameOpacity() ?? null,
        baseOpacity: token.getFactionCustomBaseOpacity() ?? null,
      };
    } catch (error) {
      logger.error("Failed to read the custom border of token '%s':", tokenIdOrName, error);
      return undefined;
    }
  }

  /**
   * Write the custom border values of a token. A null value removes the stored override.
   * @param {string} tokenIdOrName - Token identifier or token name.
   * @param {{customBorder?: boolean | null, colorInt?: string | null, colorExt?: string | null, frameOpacity?: number | null, baseOpacity?: number | null}} options - Values to store.
   * @returns {Promise<void>}
   */
  async setTokenCustomBorder(tokenIdOrName, options) {
    validateTokenId(tokenIdOrName);
    const flags = validateCustomBorderOptions(options);
    const token = findToken(tokenIdOrName);
    if (!token) {
      warnMissingToken(tokenIdOrName);
      return;
    }
    try {
      for (const [flag, value] of Object.entries(flags)) {
        if (value === null) {
          await token.document.unsetFlag(MODULE_ID, flag);
        } else {
          await token.document.setFlag(MODULE_ID, flag, value);
        }
      }
      logger.debug("Updated the custom border of token: %s", token.name);
    } catch (error) {
      logger.error("Failed to update the custom border of token '%s':", tokenIdOrName, error);
      throw error;
    }
  }

  /**
   * Read the effective border style of a token, including the opacity used for hidden tokens.
   * @param {string} tokenIdOrName - Token identifier or token name.
   * @returns {Promise<TokenBorderStyle | undefined>} Effective values, or undefined for an unknown token.
   */
  async getTokenBorderStyle(tokenIdOrName) {
    validateTokenId(tokenIdOrName);
    const token = findToken(tokenIdOrName);
    if (!token) {
      warnMissingToken(tokenIdOrName);
      return undefined;
    }
    try {
      const hidden = Boolean(token.document?.hidden);
      return {
        enabled: await this.isTokenBorderEnabled(tokenIdOrName),
        hidden,
        alpha: hidden ? HIDDEN_TOKEN_ALPHA : 1,
        frameOpacity: getFrameOpacity(token),
        baseOpacity: getBaseOpacity(token),
        customBorder: Boolean(token.getFactionCustomBorder()),
        colors: await this.getTokenBorderFactionColor(tokenIdOrName),
      };
    } catch (error) {
      logger.error("Failed to read the border style of token '%s':", tokenIdOrName, error);
      return undefined;
    }
  }

  /**
   * Redraw the faction border of every token on the canvas.
   * @returns {Promise<void>}
   */
  async updateAllTokens() {
    try {
      const { TokenFactions } = await import("./factions.js");
      await TokenFactions.updateAllTokens();
      logger.debug("Updated all token factions");
    } catch (error) {
      logger.error("Failed to update all tokens:", error);
      throw error;
    }
  }

  /**
   * Set the faction border flag of every token of the active scene.
   * @param {boolean} enabled - Whether the scene tokens draw their border.
   * @returns {Promise<number>} Number of tokens that received the flag.
   */
  async setSceneTokensBorderFaction(enabled) {
    if (typeof enabled !== "boolean") {
      throw new TypeError("enabled must be a boolean");
    }
    const { TokenFactions } = await import("./factions.js");
    const updated = await TokenFactions.setSceneTokensBorder(enabled);
    logger.debug("%s faction border for %d scene tokens", enabled ? "Enabled" : "Disabled", updated);
    return updated;
  }

  /**
   * Toggle the faction border of every token of the active scene.
   * @returns {Promise<boolean>} State applied to the scene tokens.
   */
  async toggleSceneTokensBorderFaction() {
    const { TokenFactions } = await import("./factions.js");
    const enabled = await TokenFactions.toggleSceneTokensBorder();
    logger.debug("%s faction border for the scene tokens", enabled ? "Enabled" : "Disabled");
    return enabled;
  }

  /**
   * Resolve the readiness promise after initialization completes.
   * @internal
   * @returns {void}
   */
  _markReady() {
    if (this.#status !== "initializing") return;
    this.#status = "ready";
    this.#resolveReady(this);
  }

  /**
   * Reject readiness and retain the startup failure.
   * @internal
   * @param {unknown} error
   * @returns {void}
   */
  _failInitialization(error) {
    if (this.#status !== "initializing") return;
    this.#error = error instanceof Error ? error : new Error(String(error));
    this.#status = "failed";
    this.#rejectReady(this.#error);
  }
}

let settingsApplication;

/**
 * Create or reuse the module settings application.
 * @returns {Promise<SettingsView>}
 */
async function openModuleSettings() {
  if (!settingsApplication) {
    const { ModuleSettingsApplication } = await import("./applications/module-settings.js");
    settingsApplication = new ModuleSettingsApplication();
  }
  await settingsApplication.render({ force: true });
  return settingsApplication;
}

/** Shared API registered on the installed Foundry module. */
export const moduleApi = new ModuleApi();
/**
 * Complete the shared API's startup.
 * @returns {void}
 */
export const markModuleReady = () => moduleApi._markReady();
/**
 * Record a failure in the shared API.
 * @param {unknown} error
 * @returns {void}
 */
export const failModuleInitialization = (error) => moduleApi._failInitialization(error);

/**
 * Find a token placeable by identifier or name.
 * @param {string} tokenIdOrName - Token identifier or token name.
 * @returns {any | undefined} Token placeable, or undefined when the canvas is not ready.
 */
function findToken(tokenIdOrName) {
  if (!game.canvas?.tokens?.placeables) {
    return undefined;
  }
  return game.canvas.tokens.placeables.find((token) => {
    return isStringEquals(token.id, tokenIdOrName) || isStringEquals(token.name, tokenIdOrName);
  });
}

/**
 * Reject an empty token reference.
 * @param {string} tokenIdOrName - Token identifier or token name.
 * @returns {void}
 */
function validateTokenId(tokenIdOrName) {
  if (!tokenIdOrName || typeof tokenIdOrName !== "string" || tokenIdOrName.trim() === "") {
    throw new Error("Token identifier must be a non-empty string");
  }
}

/**
 * Warn the user about an unknown token reference.
 * @param {string} tokenIdOrName - Token identifier or token name.
 * @returns {void}
 */
function warnMissingToken(tokenIdOrName) {
  const message = `No token found with reference '${tokenIdOrName}'.`;
  logger.warn("%s", message);
  ui.notifications?.warn(message);
}

/** Custom border options accepted by setTokenCustomBorder, mapped to their document flags. */
const CUSTOM_BORDER_FLAGS = Object.freeze({
  customBorder: FLAGS.FACTION_CUSTOM_BORDER,
  colorInt: FLAGS.FACTION_CUSTOM_COLOR_INT,
  colorExt: FLAGS.FACTION_CUSTOM_COLOR_EXT,
  frameOpacity: FLAGS.FACTION_CUSTOM_FRAME_OPACITY,
  baseOpacity: FLAGS.FACTION_CUSTOM_BASE_OPACITY,
});

/** Hexadecimal color accepted by the color settings and the custom border options. */
const COLOR_PATTERN = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/**
 * Reject a setting key that the module does not register.
 * @param {string} key - Persisted setting key.
 * @returns {void}
 */
function validateSettingKey(key) {
  if (typeof key !== "string" || key.trim() === "") {
    throw new TypeError("The setting key must be a non-empty string");
  }
  if (!getSettingDefinition(key)) {
    throw new Error(`Unknown setting '${key}'`);
  }
}

/**
 * Reject a setting value that the registered type, range or choices do not accept.
 * @param {string} key - Persisted setting key.
 * @param {any} value - Candidate value.
 * @returns {void}
 */
function validateSettingValue(key, value) {
  validateSettingKey(key);
  const definition = getSettingDefinition(key);
  if (definition.type === Boolean) {
    if (typeof value !== "boolean") {
      throw new TypeError(`The setting '${key}' must be a boolean`);
    }
    return;
  }
  if (definition.type === Number) {
    validateNumber(value, `The setting '${key}'`);
    if (definition.range && (value < definition.range.min || value > definition.range.max)) {
      throw new RangeError(`The setting '${key}' must be between ${definition.range.min} and ${definition.range.max}`);
    }
    return;
  }
  if (typeof value !== "string") {
    throw new TypeError(`The setting '${key}' must be a string`);
  }
  if (definition.choices && !Object.hasOwn(definition.choices, value)) {
    throw new RangeError(`The setting '${key}' must be one of: ${Object.keys(definition.choices).join(", ")}`);
  }
  if (isColorSetting(key)) {
    validateColor(value, `The setting '${key}'`);
  }
}

/**
 * Check whether a setting stores a hexadecimal color.
 * @param {string} key - Persisted setting key.
 * @returns {boolean}
 */
function isColorSetting(key) {
  return /Color(?:Ex)?$/.test(key);
}

/**
 * Reject a value that is not a finite number.
 * @param {any} value - Candidate value.
 * @param {string} label - Subject used in the error message.
 * @returns {void}
 */
function validateNumber(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${label} must be a number`);
  }
}

/**
 * Reject a value that is not a hexadecimal color.
 * @param {any} value - Candidate value.
 * @param {string} label - Subject used in the error message.
 * @returns {void}
 */
function validateColor(value, label) {
  if (typeof value !== "string" || !COLOR_PATTERN.test(value)) {
    throw new RangeError(`${label} must be a hexadecimal color such as #ff0000`);
  }
}

/**
 * Reject an opacity outside the inclusive range from 0 to 1.
 * @param {any} value - Candidate value.
 * @param {string} label - Subject used in the error message.
 * @returns {void}
 */
function validateOpacity(value, label) {
  validateNumber(value, label);
  if (value < 0 || value > 1) {
    throw new RangeError(`${label} must be between 0 and 1`);
  }
}

/**
 * Validate the custom border options and map them to their document flags.
 * @param {any} options - Custom border values keyed by option name.
 * @returns {Record<string, any>} Values keyed by document flag.
 */
function validateCustomBorderOptions(options) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("options must be an object with custom border values");
  }
  const flags = {};
  for (const [name, value] of Object.entries(options)) {
    const flag = Object.hasOwn(CUSTOM_BORDER_FLAGS, name) ? CUSTOM_BORDER_FLAGS[name] : null;
    if (!flag) {
      throw new Error(`Unknown custom border option '${name}'`);
    }
    if (value === null) {
      flags[flag] = null;
      continue;
    }
    if (name === "customBorder") {
      if (typeof value !== "boolean") {
        throw new TypeError("The customBorder option must be a boolean");
      }
    } else if (name === "colorInt" || name === "colorExt") {
      validateColor(value, `The ${name} option`);
    } else {
      validateOpacity(value, `The ${name} option`);
    }
    flags[flag] = value;
  }
  return flags;
}
