/**
 * Expose the faction flags of a token as prototype helpers.
 * @module
 */

import { FLAGS, MODULE_ID } from "./constants.js";
import { logger } from "./logger.js";

/**
 * Read one faction flag from the document of a token.
 * @param {any} token - Token placeable that owns the document.
 * @param {string} flagKey - Flag key inside the module namespace.
 * @returns {any} Stored flag value.
 */
function getFactionFlag(token, flagKey) {
  return token.document.getFlag(MODULE_ID, flagKey);
}

/**
 * Write one faction flag on the document of a token.
 * @param {any} token - Token placeable that owns the document.
 * @param {string} flagKey - Flag key inside the module namespace.
 * @param {any} value - Value to store.
 * @returns {Promise<any>} Promise resolved with the updated document.
 */
function setFactionFlag(token, flagKey, value) {
  return token.document.setFlag(MODULE_ID, flagKey, value);
}

/**
 * Install the faction getters and setters on the Token prototype.
 * @returns {void}
 */
export function initTokenFlags() {
  const TokenClass = globalThis.foundry?.canvas?.placeables?.Token ?? globalThis.Token;
  if (typeof TokenClass !== "function") {
    logger.debug("Token class is unavailable; faction helpers were not installed.");
    return;
  }

  const prototype = TokenClass.prototype;

  prototype.getFactionEnableBorder = function getFactionEnableBorder() {
    return getFactionFlag(this, FLAGS.FACTION_ENABLE_BORDER);
  };

  prototype.getFactionCustomBorder = function getFactionCustomBorder() {
    return getFactionFlag(this, FLAGS.FACTION_CUSTOM_BORDER);
  };

  prototype.getFactionCustomColorInt = function getFactionCustomColorInt() {
    return getFactionFlag(this, FLAGS.FACTION_CUSTOM_COLOR_INT);
  };

  prototype.getFactionCustomColorExt = function getFactionCustomColorExt() {
    return getFactionFlag(this, FLAGS.FACTION_CUSTOM_COLOR_EXT);
  };

  prototype.getFactionCustomFrameOpacity = function getFactionCustomFrameOpacity() {
    return getFactionFlag(this, FLAGS.FACTION_CUSTOM_FRAME_OPACITY);
  };

  prototype.getFactionCustomBaseOpacity = function getFactionCustomBaseOpacity() {
    return getFactionFlag(this, FLAGS.FACTION_CUSTOM_BASE_OPACITY);
  };

  prototype.setFactionEnableBorder = function setFactionEnableBorder(value) {
    return setFactionFlag(this, FLAGS.FACTION_ENABLE_BORDER, value);
  };

  prototype.setFactionCustomBorder = function setFactionCustomBorder(value) {
    return setFactionFlag(this, FLAGS.FACTION_CUSTOM_BORDER, value);
  };

  prototype.setFactionCustomColorInt = function setFactionCustomColorInt(value) {
    return setFactionFlag(this, FLAGS.FACTION_CUSTOM_COLOR_INT, value);
  };

  prototype.setFactionCustomColorExt = function setFactionCustomColorExt(value) {
    return setFactionFlag(this, FLAGS.FACTION_CUSTOM_COLOR_EXT, value);
  };

  prototype.setFactionCustomFrameOpacity = function setFactionCustomFrameOpacity(value) {
    return setFactionFlag(this, FLAGS.FACTION_CUSTOM_FRAME_OPACITY, value);
  };

  prototype.setFactionCustomBaseOpacity = function setFactionCustomBaseOpacity(value) {
    return setFactionFlag(this, FLAGS.FACTION_CUSTOM_BASE_OPACITY, value);
  };
}
