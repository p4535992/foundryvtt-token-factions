/**
 * Manage client diagnostics and module configuration.
 * @module
 */

import { DEFAULTS, MODULE_ID, SETTINGS, translationKey } from "./constants.js";
import { registerResetMenu } from "./settings-reset.js";
import { configureLogging, logger } from "./logger.js";

/** Module-scoped settings keys for diagnostics. */
export const SETTING_KEYS = Object.freeze({
  debug: "debug",
});

/** World settings registered by the module, in display order. */
export const WORLD_SETTINGS = Object.freeze([
  { key: SETTINGS.ENABLE_DEFAULT, type: Boolean, default: DEFAULTS.ENABLE_DEFAULT },
  {
    key: SETTINGS.COLOR_FROM,
    type: String,
    default: DEFAULTS.COLOR_FROM,
    choices: {
      "token-disposition": translationKey("setting.color-from.opt.token-disposition"),
      "actor-folder-color": translationKey("setting.color-from.opt.actor-folder-color"),
    },
  },
  {
    key: SETTINGS.BASE_OPACITY,
    type: Number,
    default: DEFAULTS.BASE_OPACITY,
    range: { min: 0, max: 1, step: 0.05 },
  },
  { key: SETTINGS.FILL_TEXTURE, type: Boolean, default: DEFAULTS.FILL_TEXTURE },
  {
    key: SETTINGS.FRAME_STYLE,
    type: String,
    default: DEFAULTS.FRAME_STYLE,
    choices: {
      flat: translationKey("setting.frame-style.opt.flat"),
      beveled: translationKey("setting.frame-style.opt.beveled"),
    },
  },
  {
    key: SETTINGS.FRAME_OPACITY,
    type: Number,
    default: DEFAULTS.FRAME_OPACITY,
    range: { min: 0, max: 1, step: 0.05 },
  },
  {
    key: SETTINGS.REMOVE_BORDERS,
    type: String,
    default: DEFAULTS.REMOVE_BORDERS,
    choices: { 0: "None", 1: "Non Owned", 2: "All" },
  },
  { key: SETTINGS.PERMANENT_BORDER, type: Boolean, default: DEFAULTS.PERMANENT_BORDER },
  { key: SETTINGS.BORDER_WIDTH, type: Number, default: DEFAULTS.BORDER_WIDTH },
  { key: SETTINGS.BORDER_GRID_SCALE, type: Boolean, default: DEFAULTS.BORDER_GRID_SCALE },
  { key: SETTINGS.BORDER_OFFSET, type: Number, default: DEFAULTS.BORDER_OFFSET },
  { key: SETTINGS.CIRCLE_BORDERS, type: Boolean, default: DEFAULTS.CIRCLE_BORDERS },
  { key: SETTINGS.SCALE_BORDER, type: Boolean, default: DEFAULTS.SCALE_BORDER },
  { key: SETTINGS.HUD_ENABLE, type: Boolean, default: DEFAULTS.HUD_ENABLE },
  {
    key: SETTINGS.HUD_COLUMN,
    type: String,
    default: DEFAULTS.HUD_COLUMN,
    choices: { Left: "Left", Right: "Right" },
  },
  {
    key: SETTINGS.HUD_TOP_BOTTOM,
    type: String,
    default: DEFAULTS.HUD_TOP_BOTTOM,
    choices: { Top: "Top", Bottom: "Bottom" },
  },
  { key: SETTINGS.CONTROLLED_COLOR, type: String, default: DEFAULTS.CONTROLLED_COLOR },
  { key: SETTINGS.CONTROLLED_COLOR_EX, type: String, default: DEFAULTS.CONTROLLED_COLOR_EX },
  { key: SETTINGS.HOSTILE_COLOR, type: String, default: DEFAULTS.HOSTILE_COLOR },
  { key: SETTINGS.HOSTILE_COLOR_EX, type: String, default: DEFAULTS.HOSTILE_COLOR_EX },
  { key: SETTINGS.FRIENDLY_COLOR, type: String, default: DEFAULTS.FRIENDLY_COLOR },
  { key: SETTINGS.FRIENDLY_COLOR_EX, type: String, default: DEFAULTS.FRIENDLY_COLOR_EX },
  { key: SETTINGS.NEUTRAL_COLOR, type: String, default: DEFAULTS.NEUTRAL_COLOR },
  { key: SETTINGS.NEUTRAL_COLOR_EX, type: String, default: DEFAULTS.NEUTRAL_COLOR_EX },
  { key: SETTINGS.PARTY_COLOR, type: String, default: DEFAULTS.PARTY_COLOR },
  { key: SETTINGS.PARTY_COLOR_EX, type: String, default: DEFAULTS.PARTY_COLOR_EX },
  { key: SETTINGS.ACTOR_FOLDER_COLOR_EX, type: String, default: DEFAULTS.ACTOR_FOLDER_COLOR_EX },
]);

/**
 * Find the definition of a registered module setting.
 * @param {string} key - Persisted setting key.
 * @returns {{key: string, type: Function, default: any, choices?: Record<string, string>, range?: {min: number, max: number}} | undefined} Setting definition, or undefined for an unknown key.
 */
export function getSettingDefinition(key) {
  if (key === SETTING_KEYS.debug) {
    return { key: SETTING_KEYS.debug, type: Boolean, default: DEFAULTS.DEBUG };
  }
  return WORLD_SETTINGS.find((definition) => definition.key === key);
}

/**
 * Read one stored module setting.
 * @param {string} key
 * @returns {any}
 */
function readSetting(key) {
  return game.settings.get(MODULE_ID, key);
}

/**
 * Read the issue tracker from the installed module's manifest.
 * @returns {string | null}
 */
export function getIssueTrackerUrl() {
  const url = URL.parse(game.modules.get(MODULE_ID)?.bugs ?? "");
  return url?.protocol === "https:" || url?.protocol === "http:" ? url.href : null;
}

/**
 * Add a read-only link beside this module's registered settings.
 * @param {unknown} _app
 * @param {HTMLElement} element
 * @returns {void}
 */
function addIssueTrackerLink(_app, element) {
  const settings =
    element.querySelector(`[name="${MODULE_ID}.${SETTING_KEYS.debug}"]`)?.closest(".form-group")?.parentElement ??
    element.querySelector(`.tab[data-tab="${MODULE_ID}"]`);
  if (!settings || settings.querySelector(`[id="${MODULE_ID}-issue-tracker"]`)) return;

  const href = getIssueTrackerUrl();
  if (!href) return;

  const link = document.createElement("a");
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = game.i18n.localize(translationKey("Settings.ReportIssue"));

  const row = document.createElement("div");
  row.id = `${MODULE_ID}-issue-tracker`;
  row.className = "form-group";
  row.append(link);
  settings.append(row);
}

/**
 * Redraw every token after a world setting changed.
 * Foundry 14 calls the setting onChange callback instead of the retired updateSetting hook.
 * @returns {void}
 */
function handleWorldSettingChange() {
  void import("./factions.js")
    .then(({ TokenFactions }) => TokenFactions.updateAllTokens())
    .catch((error) => logger.error("Failed to redraw the tokens after a setting change:", error));
}

/**
 * Register the world settings that control border rendering.
 * @returns {void}
 */
function registerWorldSettings() {
  for (const definition of WORLD_SETTINGS) {
    game.settings.register(MODULE_ID, definition.key, {
      name: translationKey(`setting.${definition.key}.name`),
      hint: translationKey(`setting.${definition.key}.hint`),
      scope: "world",
      config: true,
      type: definition.type,
      default: definition.default,
      onChange: handleWorldSettingChange,
      ...(definition.choices ? { choices: definition.choices } : {}),
      ...(definition.range ? { range: definition.range } : {}),
    });
  }
}

/**
 * Register the client debug setting, the world settings and the issue tracker link.
 * @returns {void}
 */
export function registerSettings() {
  game.settings.register(MODULE_ID, SETTING_KEYS.debug, {
    name: translationKey("setting.debug.name"),
    hint: translationKey("setting.debug.hint"),
    scope: "client",
    config: true,
    type: Boolean,
    default: DEFAULTS.DEBUG,
    /**
     * Update the client logger after a settings change.
     * @param {boolean} debug
     * @returns {void}
     */
    onChange: (debug) => configureLogging({ debug }),
  });
  registerWorldSettings();
  registerResetMenu();
  Hooks.on("renderSettingsConfig", addIssueTrackerLink);
}

/**
 * Apply the saved logging preference during setup.
 * @returns {void}
 */
export function initializeSettings() {
  // Stored settings become readable during setup, after registration in init.
  configureLogging({ debug: game.settings.get(MODULE_ID, SETTING_KEYS.debug) });
}

/**
 * Read this client's debug setting.
 * @returns {boolean}
 */
export function getDebugEnabled() {
  return game.settings.get(MODULE_ID, SETTING_KEYS.debug);
}

/**
 * Persist the client's debug preference.
 * @param {boolean} enabled
 * @returns {Promise<boolean>}
 */
export async function setDebugEnabled(enabled) {
  if (typeof enabled !== "boolean") throw new TypeError("The debug setting must be a boolean.");
  return game.settings.set(MODULE_ID, SETTING_KEYS.debug, enabled);
}

/**
 * Read the module settings without caching them.
 */
export class ModuleSettings {
  /**
   * Read whether faction borders are enabled by default.
   * @returns {boolean}
   */
  static getEnableDefault() {
    return readSetting(SETTINGS.ENABLE_DEFAULT);
  }

  /**
   * Read which source provides the faction color.
   * @returns {"token-disposition" | "actor-folder-color"}
   */
  static getColorFrom() {
    return readSetting(SETTINGS.COLOR_FROM);
  }

  /**
   * Read the opacity of the border fill.
   * @returns {number}
   */
  static getBaseOpacity() {
    return readSetting(SETTINGS.BASE_OPACITY);
  }

  /**
   * Read whether the border area is filled.
   * @returns {boolean}
   */
  static getFillTexture() {
    return readSetting(SETTINGS.FILL_TEXTURE);
  }

  /**
   * Read the frame render style.
   * @returns {"flat" | "beveled"}
   */
  static getFrameStyle() {
    return readSetting(SETTINGS.FRAME_STYLE);
  }

  /**
   * Read the opacity of the border frame.
   * @returns {number}
   */
  static getFrameOpacity() {
    return readSetting(SETTINGS.FRAME_OPACITY);
  }

  /**
   * Read which tokens should not receive a border.
   * @returns {"0" | "1" | "2"}
   */
  static getRemoveBorders() {
    return readSetting(SETTINGS.REMOVE_BORDERS);
  }

  /**
   * Read whether selected tokens use a wider border.
   * @returns {boolean}
   */
  static getPermanentBorder() {
    return readSetting(SETTINGS.PERMANENT_BORDER);
  }

  /**
   * Read the configured border width.
   * @returns {number}
   */
  static getBorderWidth() {
    return readSetting(SETTINGS.BORDER_WIDTH);
  }

  /**
   * Read whether the border width follows the grid size.
   * @returns {boolean}
   */
  static getBorderGridScale() {
    return readSetting(SETTINGS.BORDER_GRID_SCALE);
  }

  /**
   * Read the configured border offset.
   * @returns {number}
   */
  static getBorderOffset() {
    return readSetting(SETTINGS.BORDER_OFFSET);
  }

  /**
   * Read whether borders are drawn as circles.
   * @returns {boolean}
   */
  static getCircleBorders() {
    return readSetting(SETTINGS.CIRCLE_BORDERS);
  }

  /**
   * Read whether the border follows the token texture scale.
   * @returns {boolean}
   */
  static getScaleBorder() {
    return readSetting(SETTINGS.SCALE_BORDER);
  }

  /**
   * Read whether the token HUD shows the border toggle.
   * @returns {boolean}
   */
  static getHudEnable() {
    return readSetting(SETTINGS.HUD_ENABLE);
  }

  /**
   * Read the HUD column that receives the border toggle.
   * @returns {"Left" | "Right"}
   */
  static getHudColumn() {
    return readSetting(SETTINGS.HUD_COLUMN);
  }

  /**
   * Read whether the border toggle sits at the top or bottom of the column.
   * @returns {"Top" | "Bottom"}
   */
  static getHudTopBottom() {
    return readSetting(SETTINGS.HUD_TOP_BOTTOM);
  }

  /**
   * Read the inner color of a controlled token border.
   * @returns {string}
   */
  static getControlledColor() {
    return readSetting(SETTINGS.CONTROLLED_COLOR);
  }

  /**
   * Read the outer color of a controlled token border.
   * @returns {string}
   */
  static getControlledColorEx() {
    return readSetting(SETTINGS.CONTROLLED_COLOR_EX);
  }

  /**
   * Read the inner color of a hostile token border.
   * @returns {string}
   */
  static getHostileColor() {
    return readSetting(SETTINGS.HOSTILE_COLOR);
  }

  /**
   * Read the outer color of a hostile token border.
   * @returns {string}
   */
  static getHostileColorEx() {
    return readSetting(SETTINGS.HOSTILE_COLOR_EX);
  }

  /**
   * Read the inner color of a friendly token border.
   * @returns {string}
   */
  static getFriendlyColor() {
    return readSetting(SETTINGS.FRIENDLY_COLOR);
  }

  /**
   * Read the outer color of a friendly token border.
   * @returns {string}
   */
  static getFriendlyColorEx() {
    return readSetting(SETTINGS.FRIENDLY_COLOR_EX);
  }

  /**
   * Read the inner color of a neutral token border.
   * @returns {string}
   */
  static getNeutralColor() {
    return readSetting(SETTINGS.NEUTRAL_COLOR);
  }

  /**
   * Read the outer color of a neutral token border.
   * @returns {string}
   */
  static getNeutralColorEx() {
    return readSetting(SETTINGS.NEUTRAL_COLOR_EX);
  }

  /**
   * Read the inner color of a party token border.
   * @returns {string}
   */
  static getPartyColor() {
    return readSetting(SETTINGS.PARTY_COLOR);
  }

  /**
   * Read the outer color of a party token border.
   * @returns {string}
   */
  static getPartyColorEx() {
    return readSetting(SETTINGS.PARTY_COLOR_EX);
  }

  /**
   * Read the outer color of an actor folder token border.
   * @returns {string}
   */
  static getActorFolderColorEx() {
    return readSetting(SETTINGS.ACTOR_FOLDER_COLOR_EX);
  }
}
