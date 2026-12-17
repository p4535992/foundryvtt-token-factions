/**
 * Hold the inner and outer colors used to draw a faction border.
 * @module
 */

/**
 * Inner and outer colors of a token faction border.
 */
export class FactionBorderGraphics {
  /** @type {any} Inner border color. */
  INT;
  /** @type {any} Outer border color. */
  EX;

  constructor() {
    this.INT = new Color(0);
    this.EX = new Color(0);
  }
}
