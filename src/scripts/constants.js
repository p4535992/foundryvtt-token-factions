/**
 * Define the package identity, token flags, defaults and setting keys.
 * @module
 */

/** Stable Foundry package identifier. */
export const MODULE_ID = "token-factions";
/** Display name used in application windows. */
export const MODULE_TITLE = "Token Factions";
/** Source version validated against the manifest. */
export const MODULE_VERSION = "14.0.1";
/** Base path for resources served by this module. */
export const MODULE_PATH = `modules/${MODULE_ID}`;
/** Opacity of the faction border of a token hidden from the players. */
export const HIDDEN_TOKEN_ALPHA = 0.5;

/**
 * Read the installed version, falling back to the authored module version.
 * @returns {string}
 */
export function getModuleVersion() {
  return globalThis.game?.modules?.get(MODULE_ID)?.version ?? MODULE_VERSION;
}

/**
 * Qualify a localization key with the module identifier.
 * @param {string} key
 * @returns {string}
 */
export function translationKey(key) {
  return `${MODULE_ID}.${key}`;
}

/** Token document flag keys owned by this module. */
export const FLAGS = Object.freeze({
  FACTION_DRAW_FRAME: "factionDrawFrame",
  FACTION_ENABLE_BORDER: "enableBorder",
  FACTION_CUSTOM_BORDER: "customBorder",
  FACTION_CUSTOM_COLOR_INT: "customColorInt",
  FACTION_CUSTOM_COLOR_EXT: "customColorExt",
  FACTION_CUSTOM_FRAME_OPACITY: "customFrameOpacity",
  FACTION_CUSTOM_BASE_OPACITY: "customBaseOpacity",
});

/** Default values for the module settings. */
export const DEFAULTS = Object.freeze({
  ENABLE_DEFAULT: true,
  CONTROLLED_COLOR: "#FF9829",
  CONTROLLED_COLOR_EX: "#000000",
  HOSTILE_COLOR: "#E72124",
  HOSTILE_COLOR_EX: "#000000",
  FRIENDLY_COLOR: "#43DFDF",
  FRIENDLY_COLOR_EX: "#000000",
  NEUTRAL_COLOR: "#F1D836",
  NEUTRAL_COLOR_EX: "#000000",
  PARTY_COLOR: "#33BC4E",
  PARTY_COLOR_EX: "#000000",
  ACTOR_FOLDER_COLOR_EX: "#000000",
  COLOR_FROM: "token-disposition",
  BASE_OPACITY: 0.5,
  FILL_TEXTURE: true,
  FRAME_STYLE: "flat",
  FRAME_OPACITY: 1,
  REMOVE_BORDERS: "0",
  PERMANENT_BORDER: false,
  BORDER_WIDTH: 4,
  BORDER_GRID_SCALE: false,
  BORDER_OFFSET: 0,
  CIRCLE_BORDERS: false,
  SCALE_BORDER: false,
  HUD_ENABLE: true,
  HUD_COLUMN: "Right",
  HUD_TOP_BOTTOM: "Bottom",
  DEBUG: false,
});

/** Persisted setting keys. Existing worlds keep these identifiers. */
export const SETTINGS = Object.freeze({
  COLOR_FROM: "color-from",
  BASE_OPACITY: "base-opacity",
  ENABLE_DEFAULT: "enable-default",
  FILL_TEXTURE: "fillTexture",
  FRAME_STYLE: "frame-style",
  FRAME_OPACITY: "frame-opacity",
  REMOVE_BORDERS: "removeBorders",
  PERMANENT_BORDER: "permanentBorder",
  BORDER_WIDTH: "borderWidth",
  BORDER_GRID_SCALE: "borderGridScale",
  BORDER_OFFSET: "borderOffset",
  CIRCLE_BORDERS: "circleBorders",
  SCALE_BORDER: "scaleBorder",
  HUD_ENABLE: "hudEnable",
  HUD_COLUMN: "hudColumn",
  HUD_TOP_BOTTOM: "hudTopBottom",
  CONTROLLED_COLOR: "controlledColor",
  CONTROLLED_COLOR_EX: "controlledColorEx",
  HOSTILE_COLOR: "hostileColor",
  HOSTILE_COLOR_EX: "hostileColorEx",
  FRIENDLY_COLOR: "friendlyColor",
  FRIENDLY_COLOR_EX: "friendlyColorEx",
  NEUTRAL_COLOR: "neutralColor",
  NEUTRAL_COLOR_EX: "neutralColorEx",
  PARTY_COLOR: "partyColor",
  PARTY_COLOR_EX: "partyColorEx",
  ACTOR_FOLDER_COLOR_EX: "actorFolderColorEx",
  DEBUG: "debug",
});
