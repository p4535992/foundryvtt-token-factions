/**
 * Collect generic helpers shared by the module.
 * @module
 */

import { logger } from "../logger.js";
import { TokenFactions } from "../factions.js";

/**
 * Check whether at least one active game master is connected.
 * @returns {boolean}
 */
export function isGMConnected() {
  return Array.from(game.users).some((user) => user.isGM && user.active);
}

/**
 * Wait for a number of milliseconds.
 * @param {number} ms - Delay in milliseconds.
 * @returns {Promise<void>}
 */
export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Localize a string and strip everything that is not alphanumeric.
 * @param {string | undefined} stringToCleanUp - String or localization key to clean.
 * @returns {string | undefined} Lowercase alphanumeric string, or the input when it is empty.
 */
export function cleanUpString(stringToCleanUp) {
  // regex expression to match all non-alphanumeric characters in string
  const regex = /[^A-Za-z0-9]/g;
  if (stringToCleanUp) {
    return game.i18n.localize(stringToCleanUp)?.replace(regex, "").toLowerCase();
  } else {
    return stringToCleanUp;
  }
}

/**
 * Compare two strings after cleaning them.
 * @param {string | undefined} stringToCheck1 - First string to compare.
 * @param {string | undefined} stringToCheck2 - Second string to compare.
 * @param {boolean} [startsWith] - Compare prefixes instead of equality.
 * @returns {boolean}
 */
export function isStringEquals(stringToCheck1, stringToCheck2, startsWith = false) {
  if (stringToCheck1 && stringToCheck2) {
    const s1 = cleanUpString(stringToCheck1) ?? "";
    const s2 = cleanUpString(stringToCheck2) ?? "";
    if (startsWith) {
      return s1.startsWith(s2) || s2.startsWith(s1);
    } else {
      return s1 === s2;
    }
  } else {
    return stringToCheck1 === stringToCheck2;
  }
}

/**
 * Collect the tokens the current user owns or controls.
 * @param {boolean} priorityToControlledIfGM - Prefer controlled tokens for a game master.
 * @returns {any[]} Tokens available to the current user.
 */
export function getOwnedTokens(priorityToControlledIfGM) {
  const gm = game.user?.isGM;

  if (gm) {
    if (priorityToControlledIfGM) {
      const arr = canvas.tokens?.controlled;
      if (arr && arr.length > 0) {
        return arr;
      }
    }
    return canvas.tokens?.placeables || [];
  }

  if (priorityToControlledIfGM) {
    const arr = canvas.tokens?.controlled;
    if (arr && arr.length > 0) {
      return arr;
    }
  }
  let ownedTokens = canvas.tokens?.placeables.filter((token) => token.isOwner && (!token.document.hidden || gm)) || [];

  if (ownedTokens.length === 0 && canvas.tokens?.controlled && canvas.tokens?.controlled.length === 0) {
    // Check if controlled is empty too
    ownedTokens =
      canvas.tokens?.placeables.filter(
        (token) => (token.observer || token.isOwner) && (!token.document.hidden || gm),
      ) || [];
  }
  return ownedTokens;
}

/**
 * Check whether an object has no content.
 * @param {any} obj - Value to inspect.
 * @returns {boolean}
 */
export function isEmptyObject(obj) {
  if (obj === null || obj === undefined) {
    return true;
  }
  if (isRealNumber(obj)) {
    return false;
  }
  // Consider that `Object.keys(new Date()).length === 0` is true.
  if (obj instanceof Object && Object.keys(obj).length === 0 && !(obj instanceof Date)) {
    return true;
  }
  if (obj instanceof Array && obj.length === 0) {
    return true;
  }
  return false;
}

/**
 * Check whether a value is a finite number.
 * @param {any} inNumber - Value to inspect.
 * @returns {boolean}
 */
export function isRealNumber(inNumber) {
  return !isNaN(inNumber) && typeof inNumber === "number" && isFinite(inNumber);
}

/**
 * Check whether a value is the text of a boolean.
 * @param {any} inBoolean - Value to inspect.
 * @returns {boolean}
 */
export function isRealBoolean(inBoolean) {
  return String(inBoolean) === "true" || String(inBoolean) === "false";
}

/**
 * Read a boolean text and return null for any other value.
 * @param {any} inBoolean - Value to inspect.
 * @returns {boolean | null}
 */
export function isRealBooleanOrElseNull(inBoolean) {
  return isRealBoolean(inBoolean) ? Boolean(inBoolean) : null;
}

/**
 * Find a token placeable on the canvas by identifier.
 * @param {string} tokenId - Identifier of the token.
 * @returns {any | null} Token placeable, or null when it is not placed.
 */
export function getToken(tokenId) {
  if (!canvas || !canvas.tokens) {
    return null;
  }
  const token = canvas.tokens.get(tokenId);
  return token || null;
}

/**
 * Find a token document by token identifier, scene token identifier or actor identifier.
 * @param {string} tokenId - Identifier of the token, document or actor.
 * @returns {any | null} Token document, or null when none matches.
 */
export function getTokenDocument(tokenId) {
  const token = getToken(tokenId);
  if (token) {
    return token.document ?? null;
  }
  const td = game.scenes?.current?.tokens?.find((t) => t.id === tokenId);
  if (td) {
    return td;
  }
  const actor = game.actors?.get(tokenId);
  if (actor && actor.token) {
    return actor.token;
  }
  if (actor && actor.getActiveTokens()?.length > 0) {
    return actor.getActiveTokens()[0]?.document ?? null;
  }
  return null;
}

/**
 * Find a token placeable on the canvas by its name.
 * @param {string} tokenName - Name to look for.
 * @param {{ caseSensitive?: boolean }} [options] - Comparison options.
 * @returns {any | null} Token placeable, or null when none matches.
 */
export function getTokenByTokenName(tokenName, { caseSensitive = false } = {}) {
  if (!canvas || !canvas.tokens) {
    return null;
  }
  const token = canvas.tokens.placeables.find((t) => {
    if (caseSensitive) {
      return t.name === tokenName;
    } else {
      return t.name?.toLowerCase() === tokenName?.toLowerCase();
    }
  });
  return token || null;
}

/**
 * Find the first token placeable that represents an actor.
 * @param {string} actorId - Identifier of the actor.
 * @returns {any | null} Token placeable, or null when none matches.
 */
export function getTokenByActorId(actorId) {
  if (!canvas || !canvas.tokens) {
    return null;
  }
  const tokens = canvas.tokens.placeables.filter((t) => t.actor?.id === actorId);
  if (tokens && tokens.length > 0) {
    return tokens[0] || null;
  }
  return null;
}

/**
 * Read the grid type of the active scene.
 * @returns {number} Grid type constant.
 */
export function getGridType() {
  if (canvas?.scene) {
    return canvas.scene.grid.type;
  }
  return CONST.GRID_TYPES.SQUARE;
}

/**
 * Compute the center of a placeable object.
 * @param {any} token - Token or placeable object.
 * @returns {{ x: number, y: number }} Center coordinates.
 */
export function getCenter(token) {
  const xOffset = token.w / 2;
  const yOffset = token.h / 2;
  return { x: token.x + xOffset, y: token.y + yOffset };
}

/**
 * Compute the center of the grid cell that contains a point.
 * @param {{ x: number, y: number }} point - Coordinates of a point in the grid cell.
 * @returns {{ x: number, y: number }} Center coordinates of the grid cell.
 */
export function getGridCenter({ x, y }) {
  const s = canvas?.scene?.grid?.size ?? 100;
  const xOffset = s / 2;
  const yOffset = s / 2;
  if (!canvas?.grid) {
    return { x: x - xOffset, y: y - yOffset };
  }
  return canvas.grid.getCenterPoint({ x, y });
}

/**
 * Compute the top left corner of the grid cell that contains a point.
 * @param {{ x: number, y: number }} point - Coordinates of a point in the grid cell.
 * @returns {{ x: number, y: number }} Top left corner of the grid cell.
 */
export function getGridOffset({ x, y }) {
  if (!canvas?.grid) {
    return { x: x, y: y };
  }
  return canvas.grid.getTopLeftPoint({ x, y });
}

/**
 * Compute the center of the grid cell that contains a point.
 * @param {{ x: number, y: number }} point - Coordinates of a point in the grid cell.
 * @returns {{ x: number, y: number }} Center coordinates of the grid cell.
 */
export function getGridPoint({ x, y }) {
  const s = canvas?.scene?.grid?.size ?? 100;
  const xOffset = s / 2;
  const yOffset = s / 2;
  if (!canvas?.grid) {
    return { x: x - xOffset, y: y - yOffset };
  }
  return canvas.grid.getCenterPoint({ x, y });
}

/**
 * Read the grid layer of the canvas.
 * @returns {any | null} Grid layer, or null when the canvas is not ready.
 */
export function getGridLayer() {
  if (!canvas || !canvas.grid) {
    return null;
  }
  return canvas.grid;
}

/**
 * Read the token layer of the canvas.
 * @returns {any | null} Token layer, or null when the canvas is not ready.
 */
export function getTokenLayer() {
  if (!canvas || !canvas.tokens) {
    return null;
  }
  return canvas.tokens;
}

/**
 * Check whether a dotted key exists on an object.
 * @param {object} obj - Object to inspect.
 * @param {string} key - Dotted key to look for.
 * @returns {boolean}
 */
export function hasProperty(obj, key) {
  return foundry.utils.hasProperty(obj, key);
}

/**
 * Check whether a dotted key exists on an object.
 * @param {any} obj - Object to inspect.
 * @param {string} key - Dotted key to look for.
 * @returns {boolean}
 */
export function hasDataProperty(obj, key) {
  return hasProperty(obj, key);
}

/**
 * Delay a function call until the delay elapsed without new calls.
 * @param {(...args: any[]) => void} func - Function to delay.
 * @param {number} delay - Delay in milliseconds.
 * @returns {(...args: any[]) => void} Debounced function.
 */
export function debounce(func, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
}

/**
 * Convert degrees to radians.
 * @param {number} degrees - Angle in degrees.
 * @returns {number} Angle in radians.
 */
export function degreesToRadians(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Convert radians to degrees.
 * @param {number} radians - Angle in radians.
 * @returns {number} Angle in degrees.
 */
export function radiansToDegrees(radians) {
  return radians * (180 / Math.PI);
}

/**
 * Return a random integer between two bounds, both inclusive.
 * @param {number} min - Lower bound.
 * @param {number} max - Upper bound.
 * @returns {number} Random integer.
 */
export function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Return a random float between two bounds.
 * @param {number} min - Lower bound, inclusive.
 * @param {number} max - Upper bound, exclusive.
 * @returns {number} Random float.
 */
export function getRandomFloat(min, max) {
  return Math.random() * (max - min) + min;
}

/**
 * Return a random boolean.
 * @returns {boolean} Random boolean.
 */
export function getRandomBool() {
  return Math.random() >= 0.5;
}

/**
 * Return a random item of an array.
 * @param {any[]} arr - Array to choose from.
 * @returns {any} Random item, or undefined when the array is empty.
 */
export function getRandomItem(arr) {
  if (!arr || arr.length === 0) {
    return undefined;
  }
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Remove undefined items from an array.
 * @param {any[]} arr - Array to filter.
 * @returns {any[]} Array without undefined items.
 */
export function removeUndefinedItems(arr) {
  return arr.filter((el) => {
    return typeof el !== "undefined";
  });
}

/**
 * Remove duplicate items from an array.
 * @param {any[]} arr - Array to deduplicate.
 * @returns {any[]} Array without duplicates.
 */
export function removeDuplicates(arr) {
  return [...new Set(arr)];
}

/**
 * Resolve a color from a hexadecimal string, a faction color key or a named color.
 * @param {string} colorName - Color text to resolve.
 * @returns {any} Resolved color, or undefined when the text is not a known color.
 */
export function getColor(colorName) {
  if (!colorName) {
    return undefined;
  }

  // 1. Handle direct hex
  if (colorName.startsWith("#")) {
    try {
      return Color.from(colorName);
    } catch {
      logger.warn("Invalid hex color: %s", colorName);
      return undefined;
    }
  }

  // 2. Check our custom defaults (case-insensitive for keys)
  if (typeof TokenFactions !== "undefined" && TokenFactions.defaultColors) {
    const lcColorName = colorName.toLowerCase();
    const colorHexFromDefaults = TokenFactions.defaultColors[lcColorName];
    if (colorHexFromDefaults) {
      try {
        return Color.from(colorHexFromDefaults);
      } catch {
        logger.warn("Invalid color string '%s' from defaults for key '%s'.", colorHexFromDefaults, lcColorName);
        // Fall through to general name parsing if default is invalid
      }
    }
  }

  // 3. Try to parse as a named color (e.g., CSS colors "red", "blue")
  try {
    const color = Color.from(colorName);
    // A common issue is Color.from("unknown string") returning black (0x000000).
    const isBlack = color.valueOf() === 0;
    const inputIsBlack = colorName.toLowerCase() === "black" || /^#0{3}(?:0{3})?$/i.test(colorName);
    // Check against Foundry's known named colors (keys are uppercase)
    const isNamedColor = !!Color.NAMED_COLORS[colorName.toUpperCase()];

    if (isBlack && !inputIsBlack && !isNamedColor) {
      logger.debug("Color.from parsed '%s' as black, but it is not a standard named color.", colorName);
      return undefined;
    }
    return color;
  } catch {
    logger.debug("'%s' could not be parsed by Color.from().", colorName);
    return undefined;
  }
}
