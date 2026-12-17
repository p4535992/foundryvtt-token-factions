/**
 * Coordinate token factions across the canvas.
 * @module
 */

import { FLAGS, MODULE_ID } from "./constants.js";
import { logger } from "./logger.js";
import { TokenFaction } from "./token-faction.js";
import { initTexture as initTextures } from "./render.js";
import { ModuleSettings } from "./settings.js";

/**
 * Manage the faction borders of every token on the canvas.
 */
export class TokenFactions {
  /** Frame styles supported by the module. */
  static TOKEN_FACTIONS_FRAME_STYLE = {
    FLAT: "flat",
    BELEVELED: "beveled",
    BORDER: "border",
  };

  /** @type {Record<string, string>} Colors resolved from the world settings. */
  static defaultColors = {};

  /**
   * Resolve the faction key of a token from its actor and disposition.
   * @param {any} token - Token placeable to inspect.
   * @returns {string | undefined} Faction key, or undefined when unknown.
   */
  static dispositionKey(token) {
    const dispositionValue = parseInt(String(token.document.disposition), 10);

    let disposition;

    if (token.actor && token.actor.hasPlayerOwner && token.actor.type === "character") {
      disposition = "party-member";
    } else if (token.actor && token.actor.hasPlayerOwner) {
      disposition = "party-npc";
    } else if (dispositionValue === 1) {
      disposition = "friendly-npc";
    } else if (dispositionValue === 0) {
      disposition = "neutral-npc";
    } else if (dispositionValue === -1) {
      disposition = "hostile-npc";
    }
    return disposition;
  }

  /**
   * Resolve the configured default colors and load the beveled frame textures.
   * @returns {Promise<void>}
   */
  static async onInit() {
    TokenFactions.defaultColors = {
      "party-member": ModuleSettings.getPartyColor(),
      "party-npc": ModuleSettings.getPartyColor(),
      "friendly-npc": ModuleSettings.getFriendlyColor(),
      "neutral-npc": ModuleSettings.getNeutralColor(),
      "hostile-npc": ModuleSettings.getHostileColor(),

      "controlled-npc": ModuleSettings.getControlledColor(),
      "neutral-external-npc": ModuleSettings.getNeutralColorEx(),
      "friendly-external-npc": ModuleSettings.getFriendlyColorEx(),
      "hostile-external-npc": ModuleSettings.getHostileColorEx(),
      "controlled-external-npc": ModuleSettings.getControlledColorEx(),
      "party-external-member": ModuleSettings.getPartyColorEx(),
      "party-external-npc": ModuleSettings.getPartyColorEx(),
    };

    await initTextures();
  }

  /**
   * Create the faction of every token placed on the canvas.
   * @param {any} canvasObject - Canvas that owns the token placeables.
   * @returns {void}
   */
  static setupTokens(canvasObject) {
    logger.debug("Setup tokens");
    canvasObject.tokens?.placeables.forEach((token) => {
      TokenFactions.setupFactionForToken(token);
    });
  }

  /**
   * Redraw the tokens whose actor belongs to an updated folder.
   * @param {any} tokenFolder - Folder document that changed.
   * @returns {void}
   */
  static updateTokenFolder(tokenFolder) {
    logger.debug("Updating folder");
    const tokens = game.canvas?.tokens?.placeables;

    if (tokens) {
      for (const token of tokens) {
        if (token.actor?.folder?.id === tokenFolder.id) {
          token.faction.updateToken();
        }
      }
    }
  }

  /**
   * Redraw the faction of every token on the canvas.
   * @returns {Promise<void>}
   */
  static async updateAllTokens() {
    logger.debug("Updating all tokens");
    game.canvas?.tokens?.placeables.forEach((token) => {
      token?.faction?.updateToken();
    });
  }

  /**
   * Read whether any token of the active scene draws its faction border.
   * @returns {boolean} Whether at least one scene token has the border enabled.
   */
  static isSceneBorderEnabled() {
    const tokens = game.canvas?.tokens?.placeables ?? [];
    return tokens.some((token) => token.getFactionEnableBorder() ?? ModuleSettings.getEnableDefault());
  }

  /**
   * Set the faction border flag of every token of the active scene.
   * @param {boolean} enabled - Whether the scene tokens draw their border.
   * @returns {Promise<number>} Number of tokens that received the flag.
   */
  static async setSceneTokensBorder(enabled) {
    const tokens = game.canvas?.tokens?.placeables ?? [];
    let updated = 0;

    for (const token of tokens) {
      try {
        await token.document.setFlag(MODULE_ID, FLAGS.FACTION_ENABLE_BORDER, enabled);
        updated += 1;
      } catch (error) {
        logger.error("Failed to update the faction border of token '%s':", token.document?.name, error);
      }
    }

    return updated;
  }

  /**
   * Toggle the faction border of every token of the active scene.
   * @returns {Promise<boolean>} State applied to the scene tokens.
   */
  static async toggleSceneTokensBorder() {
    const enabled = !TokenFactions.isSceneBorderEnabled();
    await TokenFactions.setSceneTokensBorder(enabled);
    return enabled;
  }

  /**
   * Attach a faction to one token placeable.
   * @param {any} token - Token placeable that receives a faction.
   * @returns {TokenFaction} Faction attached to the token.
   */
  static setupFactionForToken(token) {
    logger.debug("Setting up faction for token %s", token.name);
    const faction = new TokenFaction(token);
    return faction;
  }

  /**
   * Constrain a number to an inclusive range.
   * @param {number} value - Value to constrain.
   * @param {number} max - Upper bound.
   * @param {number} min - Lower bound.
   * @returns {number} Constrained value.
   */
  static _clamp(value, max, min) {
    return Math.min(Math.max(value, min), max);
  }

  /**
   * Format one color channel as a two digit hexadecimal string.
   * @param {number} c - Channel value between 0 and 255.
   * @returns {string} Two digit hexadecimal string.
   */
  static _componentToHex(c) {
    const hex = c.toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }

  /**
   * Convert a channel triplet into a hexadecimal color.
   * @param {number[]} rgb - Red, green and blue channels.
   * @returns {string} Hexadecimal color, or black when the triplet is invalid.
   */
  static _rgbToHex(rgb) {
    if (rgb[0] === undefined || rgb[1] === undefined || rgb[2] === undefined) {
      logger.error("RGB color invalid");
      return "#000000";
    }

    return (
      "#" +
      TokenFactions._componentToHex(rgb[0]) +
      TokenFactions._componentToHex(rgb[1]) +
      TokenFactions._componentToHex(rgb[2])
    );
  }

  /**
   * Convert a hexadecimal color into its channels.
   * @param {string} hex - Hexadecimal color, with or without the leading hash.
   * @returns {{ r: number, g: number, b: number } | null} Channels, or null when the color is invalid.
   */
  static _hexToRgb(hex) {
    const regexp = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i;
    const result = regexp.exec(hex);

    if (result == null || result[1] === undefined || result[2] === undefined || result[3] === undefined) {
      logger.error("HEX color invalid");
      return null;
    }

    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  }

  /**
   * Interpolate two channel triplets.
   * @param {number[]} color1 - First channel triplet.
   * @param {number[]} color2 - Second channel triplet.
   * @param {number} factor - Interpolation factor between 0 and 1.
   * @returns {number[]} Interpolated channel triplet.
   */
  static _interpolateColor(color1, color2, factor) {
    if (!(color1.length === 3 && color2.length === 3)) {
      logger.error("Invalid color array");
      return [0, 0, 0];
    }

    if (arguments.length < 3) {
      factor = 0.5;
    }

    return color1.map((value, index) => {
      return Math.round(value + factor * (color2[index] - value));
    });
  }

  /**
   * Interpolate a number of steps between two color strings.
   * @param {string} color1Str - First color string containing three numbers.
   * @param {string} color2Str - Second color string containing three numbers.
   * @param {number} steps - Number of interpolated colors to produce.
   * @returns {number[][]} Interpolated channel triplets.
   */
  static _interpolateColors(color1Str, color2Str, steps) {
    const stepFactor = 1 / (steps - 1);
    const interpolatedColorArray = [];

    const color1 = color1Str.match(/\d+/g)?.map(Number);
    const color2 = color2Str.match(/\d+/g)?.map(Number);

    if (!color1 || !color2) {
      logger.error("Invalid color string format for interpolation");
      return [];
    }

    for (let i = 0; i < steps; i++) {
      interpolatedColorArray.push(TokenFactions._interpolateColor(color1, color2, stepFactor * i));
    }

    return interpolatedColorArray;
  }
}
