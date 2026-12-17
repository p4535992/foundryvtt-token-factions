/**
 * Own the border container of one token placeable.
 * @module
 */

import { MODULE_ID } from "./constants.js";
import { logger } from "./logger.js";
import { drawBorderFaction, isTokenVisible } from "./render.js";

/**
 * Border container attached to a token placeable.
 */
export class TokenFaction {
  /** @type {any} Token placeable that owns this faction. */
  token = null;
  /** @type {any} Container that holds the border graphics. */
  container = null;

  /**
   * Attach a faction container to a token and draw its border.
   * @param {any} token - Token placeable that receives the faction.
   */
  constructor(token) {
    logger.debug("Creating token's faction for %s", token.name);
    token.faction = this;
    this.token = token;
    this.container = token.addChildAt(this.createTokenContainer(), 0);
    drawBorderFaction(token);
  }

  /**
   * Redraw the border of the owning token.
   * @returns {void}
   */
  updateToken() {
    if (!this.token) {
      logger.warn("No token was setup");
      return;
    }

    if (typeof globalThis.Token === "function" && !(this.token instanceof globalThis.Token)) {
      logger.warn("Token is not a Token instance");
      return;
    }

    logger.debug("Updating token %s", this.token.document.name);
    drawBorderFaction(this.token);
  }

  /**
   * Align the visibility of the border container with the visibility of the token.
   * @returns {void}
   */
  syncVisibility() {
    if (!this.container) {
      return;
    }

    this.container.visible = isTokenVisible(this.token);
  }

  /**
   * Create the container that holds the border graphics.
   * @returns {any} Empty container named after the module.
   */
  createTokenContainer() {
    const container = new PIXI.Container();
    container.name = MODULE_ID;
    return container;
  }

  /**
   * Detach the faction container from the owning token.
   * @returns {void}
   */
  destroy() {
    this.container.destroy();

    if (this.token) {
      logger.debug("Destroying token's faction for %s", this.token.name);
      this.token.removeChild(this.container);
      this.token.faction = null;
      this.token = null;
    }
  }
}
