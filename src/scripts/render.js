/**
 * Draw the faction border of a token.
 * @module
 */

import { TokenFactions } from "./factions.js";
import { DEFAULTS, HIDDEN_TOKEN_ALPHA, MODULE_ID, MODULE_PATH } from "./constants.js";
import { logger } from "./logger.js";
import { ModuleSettings } from "./settings.js";

/** @type {any} Texture of the beveled border gradient. */
let bevelGradient = null;
/** @type {any} Texture of the beveled border pattern. */
let bevelTexture = null;

/**
 * Load the textures used by the beveled frame style.
 * @returns {Promise<void>}
 */
export async function initTexture() {
  const loadTexture = globalThis.foundry?.canvas?.loadTexture ?? globalThis.loadTexture;
  if (typeof loadTexture !== "function") {
    logger.debug("Texture loading is unavailable in this environment.");
    return;
  }

  bevelGradient = await loadTexture(`${MODULE_PATH}/assets/bevel-gradient.jpg`);
  bevelTexture = await loadTexture(`${MODULE_PATH}/assets/bevel-texture.png`);
}

/**
 * Draw the faction border of one token.
 * A token hidden from the players keeps its border at half opacity, like the token itself.
 * @param {any} token - Token placeable that owns a faction container.
 * @returns {void}
 */
export function drawBorderFaction(token) {
  if (!token) {
    logger.debug("No token is found or passed");
    return;
  }

  if (!token.faction) {
    logger.debug("Token faction is not initialized");
    return;
  }

  dropTokenBoarder(token);

  if (shouldSkipDrawing(token)) {
    logger.debug("Skipping drawing border for token %s", token.document.name);
    token.faction.container.visible = false;
    return;
  }

  const borderColor = colorBorderFaction(token);

  if (!borderColor) {
    logger.debug("No border color is found for token %s", token.document.name);
    return;
  }

  if (!borderColor.INT || Number.isNaN(borderColor.INT.valueOf())) {
    logger.debug("No border color is found for token %s", token.document.name);
    return;
  }

  const frameStyle = ModuleSettings.getFrameStyle();

  logger.debug("Drawing border for token %s. Style: %s", token.document.name, frameStyle);

  // Reset container position
  token.faction.container.position.set(0, 0);
  token.faction.container.visible = true;
  token.faction.container.alpha = token.document?.hidden ? HIDDEN_TOKEN_ALPHA : 1;

  if (frameStyle === TokenFactions.TOKEN_FACTIONS_FRAME_STYLE.BELEVELED) {
    drawBeveledBorder(token, token.faction.container, borderColor);
  } else {
    drawBorder(token, token.faction.container, borderColor);
  }
}

/**
 * Remove every child of the faction container of a token.
 * @param {any} token - Token placeable that owns a faction container.
 * @returns {void}
 */
export function dropTokenBoarder(token) {
  token.faction.container.removeChildren().forEach((child) => child.destroy());
}

/**
 * Decide whether a token is visible to the current user.
 * @param {any} token - Token placeable to inspect.
 * @returns {boolean} Whether the token and its faction border may be displayed.
 */
export function isTokenVisible(token) {
  if (!token) {
    return false;
  }

  try {
    if (typeof token.isVisible === "boolean") {
      return token.isVisible;
    }
  } catch {
    // Fall back to the placeable visibility flag when the canvas visibility is not ready.
  }

  return Boolean(token.visible);
}

/**
 * Decide whether a token should not receive a faction border.
 * @param {any} token - Token placeable to inspect.
 * @returns {boolean}
 */
export function shouldSkipDrawing(token) {
  if (!isTokenVisible(token)) {
    return true;
  }

  const removeBorders = ModuleSettings.getRemoveBorders();

  if (removeBorders === "1" && !token.isOwner) {
    return true;
  } else if (removeBorders === "2") {
    return true;
  }

  return !(token.getFactionEnableBorder() ?? ModuleSettings.getEnableDefault());
}

/**
 * Draw the beveled frame style of a token border.
 * @param {any} token - Token placeable being drawn.
 * @param {any} container - Container that receives the border graphics.
 * @param {any} borderColor - Inner and outer colors of the border.
 * @returns {void}
 */
export function drawBeveledBorder(token, container, borderColor) {
  const { textureScaleX, textureScaleY } = getTextureScale(token);

  const borderOffset = ModuleSettings.getBorderOffset();
  const borderScale = getBorderScale();
  const frameOpacity = getFrameOpacity(token);
  const baseOpacity = getBaseOpacity(token);
  const fillTexture = ModuleSettings.getFillTexture();

  const tokenCenterX = token.w / 2;
  const tokenCenterY = token.h / 2;
  const tokenBorderRadiusX = (token.w * textureScaleX) / 2;
  const tokenBorderRadiusY = (token.h * textureScaleY) / 2;

  const borderWidth = getTokenBorderWidth(token);
  const scaledBorderWidth = borderWidth * borderScale;
  const scaledHalfBorderWidth = scaledBorderWidth / 2;

  const outerRing = _drawGradient(token, borderColor.INT, bevelGradient);
  const innerRing = _drawGradient(token, borderColor.INT, bevelGradient);
  const ringTexture = _drawTexture(token, borderColor.INT, bevelTexture);

  const outerRingMask = new PIXI.Graphics();
  const innerRingMask = new PIXI.Graphics();
  const ringTextureMask = new PIXI.Graphics();

  outerRing.alpha = frameOpacity;
  innerRing.alpha = frameOpacity;
  ringTexture.alpha = frameOpacity;

  const factionBorder = new PIXI.Graphics();
  container.addChild(factionBorder);

  if (fillTexture) {
    factionBorder
      .beginFill(borderColor.INT, baseOpacity)
      .drawEllipse(
        tokenCenterX,
        tokenCenterY,
        tokenBorderRadiusX - scaledBorderWidth - borderOffset - scaledHalfBorderWidth,
        tokenBorderRadiusY - scaledBorderWidth - borderOffset - scaledHalfBorderWidth,
      )
      .beginTextureFill({
        texture: PIXI.Texture.EMPTY,
        color: borderColor.INT,
        alpha: baseOpacity,
      })
      .endFill();
  }

  // Render inner shadow
  factionBorder
    .lineStyle(1.5 * scaledBorderWidth, borderColor.EX, frameOpacity * 0.6)
    .drawEllipse(
      tokenCenterX,
      tokenCenterY,
      tokenBorderRadiusX - scaledBorderWidth - borderOffset - scaledHalfBorderWidth / 2,
      tokenBorderRadiusY - scaledBorderWidth - borderOffset - scaledHalfBorderWidth / 2,
    );

  outerRingMask
    .lineStyle(scaledHalfBorderWidth, borderColor.EX, 1.0)
    .beginFill(0xffffff, 0.0)
    .drawEllipse(
      tokenCenterX,
      tokenCenterY,
      tokenBorderRadiusX - scaledBorderWidth - borderOffset,
      tokenBorderRadiusY - scaledBorderWidth - borderOffset,
    )
    .endFill();

  innerRing.anchor.set(1);
  innerRing.rotation = Math.PI;

  innerRingMask
    .lineStyle(scaledHalfBorderWidth, borderColor.EX, 1.0)
    .beginFill(0xffffff, 0.0)
    .drawEllipse(
      tokenCenterX,
      tokenCenterY,
      tokenBorderRadiusX - scaledBorderWidth - borderOffset - scaledHalfBorderWidth,
      tokenBorderRadiusY - scaledBorderWidth - borderOffset - scaledHalfBorderWidth,
    )
    .endFill();

  ringTextureMask
    .lineStyle(scaledBorderWidth, borderColor.EX, 1.0)
    .beginFill(0xffffff, 0.0)
    .drawEllipse(
      tokenCenterX,
      tokenCenterY,
      tokenBorderRadiusX - scaledBorderWidth - borderOffset - scaledHalfBorderWidth / 2,
      tokenBorderRadiusY - scaledBorderWidth - borderOffset - scaledHalfBorderWidth / 2,
    )
    .endFill();

  container.addChild(outerRing);
  container.addChild(outerRingMask);
  outerRing.mask = outerRingMask;

  container.addChild(innerRing);
  container.addChild(innerRingMask);
  innerRing.mask = innerRingMask;

  container.addChild(ringTexture);
  container.addChild(ringTextureMask);
  ringTexture.mask = ringTextureMask;
}

/**
 * Draw the flat frame style of a token border.
 * @param {any} token - Token placeable being drawn.
 * @param {any} container - Container that receives the border graphics.
 * @param {any} borderColor - Inner and outer colors of the border.
 * @returns {void}
 */
export function drawBorder(token, container, borderColor) {
  const graphics = new PIXI.Graphics();
  container.addChild(graphics);

  const tokenBorderWidth = getTokenBorderWidth(token);
  const isFilled = ModuleSettings.getFillTexture();
  const borderOffset = ModuleSettings.getBorderOffset();
  const borderScale = getBorderScale();
  const frameOpacity = getFrameOpacity(token);
  const baseOpacity = getBaseOpacity(token);

  graphics.alpha = frameOpacity;

  const shape = resolveBorderShape(token);

  if (shape === "circle") {
    drawCircleBorder(token, borderColor, graphics, isFilled, tokenBorderWidth, borderOffset, borderScale, baseOpacity);
  } else if (shape === "hex") {
    drawHexBorder(token, borderColor, graphics, isFilled, tokenBorderWidth, borderOffset, borderScale, baseOpacity);
  } else {
    drawSquareBorder(token, borderColor, graphics, isFilled, tokenBorderWidth, borderOffset, borderScale, baseOpacity);
  }
}

/**
 * Resolve the border geometry from the shape of the token itself.
 * @param {any} token - Token placeable to inspect.
 * @returns {"circle" | "hex" | "square"} Border geometry to draw.
 */
export function resolveBorderShape(token) {
  if (ModuleSettings.getCircleBorders()) {
    return "circle";
  }

  const shape = token?.shape;

  if (isCircleShape(shape)) {
    return "circle";
  }

  if (isPolygonShape(shape)) {
    return shape.points.length > 8 ? "hex" : "square";
  }

  if (shape) {
    return "square";
  }

  return isHexGrid() ? "hex" : "square";
}

/**
 * Check whether a token shape is a circle or an ellipse.
 * @param {any} shape - Shape of the token.
 * @returns {boolean}
 */
function isCircleShape(shape) {
  const pixi = globalThis.PIXI;
  if (!shape || !pixi) {
    return false;
  }
  return Boolean((pixi.Circle && shape instanceof pixi.Circle) || (pixi.Ellipse && shape instanceof pixi.Ellipse));
}

/**
 * Check whether a token shape is a polygon with point coordinates.
 * @param {any} shape - Shape of the token.
 * @returns {boolean}
 */
function isPolygonShape(shape) {
  return Boolean(shape?.points) && (Array.isArray(shape.points) || ArrayBuffer.isView(shape.points));
}

/**
 * Get the border width for a token.
 * @param {any} token - Token placeable to measure.
 * @returns {number} Border width in pixels.
 */
export function getTokenBorderWidth(token) {
  let tokenBorderWidth = ModuleSettings.getBorderWidth() || CONFIG.Canvas.objectBorderThickness;

  if (ModuleSettings.getPermanentBorder() && token.controlled) {
    tokenBorderWidth *= 2;
  }

  return tokenBorderWidth;
}

/**
 * Get the scale factor for the border based on the grid scale.
 * @returns {number} Scale factor applied to the border width.
 */
export function getBorderScale() {
  const borderGridScale = ModuleSettings.getBorderGridScale();
  return borderGridScale ? (canvas.dimensions?.size || 100) / 100 : 1;
}

/**
 * Get the frame opacity for a given token.
 * @param {any} token - Token placeable to inspect.
 * @returns {number} Frame opacity between 0 and 1.
 */
export function getFrameOpacity(token) {
  const frameOpacity = ModuleSettings.getFrameOpacity() ?? 0.5;
  const isBorderCustom = token.getFactionCustomBorder() || false;

  if (isBorderCustom) {
    return token.getFactionCustomFrameOpacity() ?? frameOpacity;
  } else {
    return frameOpacity;
  }
}

/**
 * Get the base opacity for a given token.
 * @param {any} token - Token placeable to inspect.
 * @returns {number} Fill opacity between 0 and 1.
 */
export function getBaseOpacity(token) {
  const baseOpacity = ModuleSettings.getBaseOpacity() ?? 0.5;
  const isBorderCustom = token.getFactionCustomBorder() || false;

  if (isBorderCustom) {
    return token.getFactionCustomBaseOpacity() ?? baseOpacity;
  } else {
    return baseOpacity;
  }
}

/**
 * Check whether the active scene grid is hexagonal.
 * @returns {boolean}
 */
export function isHexGrid() {
  const gridTypes = CONST.GRID_TYPES;
  const hexTypes = [gridTypes.HEXEVENQ, gridTypes.HEXEVENR, gridTypes.HEXODDQ, gridTypes.HEXODDR];
  return canvas.grid?.isHexagonal || hexTypes.includes(canvas.grid?.type ?? -1);
}

/**
 * Draw a circular token border.
 * @param {any} token - Token placeable being drawn.
 * @param {any} borderColor - Inner and outer colors of the border.
 * @param {any} graphics - Graphics object that receives the shapes.
 * @param {boolean} isFilled - Whether the border area is filled.
 * @param {number} borderWidth - Configured border width.
 * @param {number} borderOffset - Configured border offset.
 * @param {number} borderScale - Scale factor applied to the border width.
 * @param {number} baseOpacity - Fill opacity.
 * @returns {void}
 */
export function drawCircleBorder(
  token,
  borderColor,
  graphics,
  isFilled,
  borderWidth,
  borderOffset,
  borderScale,
  baseOpacity,
) {
  const { textureScaleX, textureScaleY } = getTextureScale(token);
  const scaledBorderWidth = borderWidth * borderScale;
  const scaledBorderHalfWidth = borderWidth * borderScale; // TODO this seems wrong maybe scaledBorderWidth / 2 ?

  const tokenCenterX = token.w / 2;
  const tokenCenterY = token.h / 2;

  const tokenBorderRadiusX = (token.w * textureScaleX) / 2;
  const tokenBorderRadiusY = (token.h * textureScaleY) / 2;

  if (isFilled) {
    graphics
      .beginFill(borderColor.EX, baseOpacity)
      .lineStyle(scaledBorderWidth, borderColor.EX, 0.8)
      .drawEllipse(
        tokenCenterX,
        tokenCenterY,
        tokenBorderRadiusX - scaledBorderWidth - borderOffset,
        tokenBorderRadiusY - scaledBorderWidth - borderOffset,
      )
      .beginTextureFill({
        texture: PIXI.Texture.EMPTY,
        color: borderColor.EX,
        alpha: baseOpacity,
      })
      .endFill();

    graphics
      .beginFill(borderColor.INT, baseOpacity)
      .lineStyle(scaledBorderHalfWidth, borderColor.INT, 1.0)
      .drawEllipse(
        tokenCenterX,
        tokenCenterY,
        tokenBorderRadiusX - scaledBorderHalfWidth - scaledBorderWidth / 2 - borderOffset,
        tokenBorderRadiusY - scaledBorderHalfWidth - scaledBorderWidth / 2 - borderOffset,
      )
      .beginTextureFill({
        texture: PIXI.Texture.EMPTY,
        color: borderColor.INT,
        alpha: baseOpacity,
      })
      .endFill();
  }

  graphics
    .lineStyle(scaledBorderWidth, borderColor.EX, 0.8)
    .drawEllipse(
      tokenCenterX,
      tokenCenterY,
      tokenBorderRadiusX - scaledBorderWidth - borderOffset,
      tokenBorderRadiusY - scaledBorderWidth - borderOffset,
    );

  graphics
    .lineStyle(scaledBorderHalfWidth, borderColor.INT, 1.0)
    .drawEllipse(
      tokenCenterX,
      tokenCenterY,
      tokenBorderRadiusX - scaledBorderHalfWidth - scaledBorderWidth / 2 - borderOffset,
      tokenBorderRadiusY - scaledBorderHalfWidth - scaledBorderWidth / 2 - borderOffset,
    );
}

/**
 * Draw a hexagonal token border.
 * @param {any} token - Token placeable being drawn.
 * @param {any} borderColor - Inner and outer colors of the border.
 * @param {any} graphics - Graphics object that receives the shapes.
 * @param {boolean} fillTexture - Whether the border area is filled.
 * @param {number} tokenBorderWidth - Configured border width.
 * @param {number} borderOffset - Inward offset of the border in pixels.
 * @param {number} borderScale - Scale factor applied to the border width.
 * @param {number} baseOpacity - Fill opacity.
 * @returns {void}
 */
export function drawHexBorder(
  token,
  borderColor,
  graphics,
  fillTexture,
  tokenBorderWidth,
  borderOffset,
  borderScale,
  baseOpacity,
) {
  const polygon = getBorderPolygon(token, borderOffset);
  if (!polygon) {
    logger.warn("Token shape is not defined for token %s", token.document.name);
    return;
  }

  if (fillTexture) {
    graphics
      .beginFill(borderColor.EX, baseOpacity)
      .lineStyle(tokenBorderWidth * borderScale, borderColor.EX, 0.8)
      .drawPolygon(polygon)
      .beginTextureFill({
        texture: PIXI.Texture.EMPTY,
        color: borderColor.EX,
        alpha: baseOpacity,
      })
      .endFill();

    graphics
      .beginFill(borderColor.INT, baseOpacity)
      .lineStyle((tokenBorderWidth * borderScale) / 2, borderColor.INT, 1.0)
      .drawPolygon(polygon)
      .beginTextureFill({
        texture: PIXI.Texture.EMPTY,
        color: borderColor.INT,
        alpha: baseOpacity,
      })
      .endFill();
  }

  graphics.lineStyle(tokenBorderWidth * borderScale, borderColor.EX, 0.8).drawPolygon(polygon);

  graphics.lineStyle((tokenBorderWidth * borderScale) / 2, borderColor.INT, 1.0).drawPolygon(polygon);
}

/**
 * Build a border polygon from the shape of a token without changing that shape.
 * @param {any} token - Token placeable being drawn.
 * @param {number} borderOffset - Inward offset of the border in pixels.
 * @returns {any | null} New polygon in token coordinates, or null when the token has no polygon shape.
 */
function getBorderPolygon(token, borderOffset) {
  const shape = token.shape;
  if (!isPolygonShape(shape)) {
    return null;
  }

  const { textureScaleX, textureScaleY } = getTextureScale(token);
  const { offsetX, offsetY } = getScaledOffsets(token, textureScaleX, textureScaleY);
  const points = Array.from(shape.points, (coord, index) =>
    index % 2 === 0 ? coord * textureScaleX + offsetX : coord * textureScaleY + offsetY,
  );

  if (borderOffset) {
    offsetPolygon(points, borderOffset);
  }

  return new PIXI.Polygon(points);
}

/**
 * Move the points of a polygon toward its centroid.
 * @param {number[]} points - Flat list of x and y coordinates to change in place.
 * @param {number} borderOffset - Inward offset in pixels; negative values move the points outward.
 * @returns {void}
 */
function offsetPolygon(points, borderOffset) {
  const count = points.length / 2;
  let centerX = 0;
  let centerY = 0;

  for (let index = 0; index < points.length; index += 2) {
    centerX += points[index];
    centerY += points[index + 1];
  }

  centerX /= count;
  centerY /= count;

  for (let index = 0; index < points.length; index += 2) {
    const deltaX = centerX - points[index];
    const deltaY = centerY - points[index + 1];
    const length = Math.hypot(deltaX, deltaY);
    if (length === 0) {
      continue;
    }
    const step = Math.min(Math.abs(borderOffset), length) * Math.sign(borderOffset);
    points[index] += (deltaX / length) * step;
    points[index + 1] += (deltaY / length) * step;
  }
}

/**
 * Draw a square token border.
 * @param {any} token - Token placeable being drawn.
 * @param {any} borderColor - Inner and outer colors of the border.
 * @param {any} graphics - Graphics object that receives the shapes.
 * @param {boolean} fillTexture - Whether the border area is filled.
 * @param {number} tokenBorderWidth - Configured border width.
 * @param {number} borderOffset - Configured border offset.
 * @param {number} borderScale - Scale factor applied to the border width.
 * @param {number} baseOpacity - Fill opacity.
 * @returns {void}
 */
export function drawSquareBorder(
  token,
  borderColor,
  graphics,
  fillTexture,
  tokenBorderWidth,
  borderOffset,
  borderScale,
  baseOpacity,
) {
  const { textureScaleX, textureScaleY } = getTextureScale(token);
  const { offsetX, offsetY } = getScaledOffsets(token, textureScaleX, textureScaleY);

  const tokenWidth = token.w * textureScaleX;
  const tokenHeight = token.h * textureScaleY;

  const halfBorderOffset = Math.round(borderOffset / 2);
  const halfBorderWidth = Math.round(tokenBorderWidth / 2);
  const quarterBorderWidth = Math.round(halfBorderWidth / 2);

  if (fillTexture) {
    graphics
      .beginFill(borderColor.EX, baseOpacity)
      .lineStyle(tokenBorderWidth * borderScale, borderColor.EX, 0.8)
      .drawRoundedRect(
        offsetX - quarterBorderWidth - halfBorderOffset,
        offsetY - quarterBorderWidth - halfBorderOffset,
        tokenWidth + halfBorderWidth - borderOffset,
        tokenHeight + halfBorderWidth - borderOffset,
        3,
      )
      .beginTextureFill({
        texture: PIXI.Texture.EMPTY,
        color: borderColor.EX,
        alpha: baseOpacity,
      })
      .endFill();

    graphics
      .beginFill(borderColor.INT, baseOpacity)
      .lineStyle(halfBorderWidth * borderScale, borderColor.INT, 1.0)
      .drawRoundedRect(
        offsetX - quarterBorderWidth - halfBorderOffset,
        offsetY - quarterBorderWidth - halfBorderOffset,
        tokenWidth + halfBorderWidth - borderOffset,
        tokenHeight + halfBorderWidth - borderOffset,
        3,
      )
      .beginTextureFill({
        texture: PIXI.Texture.EMPTY,
        color: borderColor.INT,
        alpha: baseOpacity,
      })
      .endFill();
  }

  graphics
    .lineStyle(tokenBorderWidth * borderScale, borderColor.EX, 0.8)
    .drawRoundedRect(
      offsetX - quarterBorderWidth - halfBorderOffset,
      offsetY - quarterBorderWidth - halfBorderOffset,
      tokenWidth + halfBorderWidth - borderOffset,
      tokenHeight + halfBorderWidth - borderOffset,
      3,
    );

  graphics
    .lineStyle(halfBorderWidth * borderScale, borderColor.INT, 1.0)
    .drawRoundedRect(
      offsetX - quarterBorderWidth - halfBorderOffset,
      offsetY - quarterBorderWidth - halfBorderOffset,
      tokenWidth + halfBorderWidth - borderOffset,
      tokenHeight + halfBorderWidth - borderOffset,
      3,
    );
}

/**
 * Create a sprite of the beveled gradient tinted with a border color.
 * @param {any} token - Token placeable being drawn.
 * @param {any} color - Tint color of the sprite.
 * @param {any} bevelGradientTexture - Gradient texture to display.
 * @returns {any} Sprite sized like the token.
 */
export function _drawGradient(token, color, bevelGradientTexture) {
  const bg = new PIXI.Sprite(bevelGradientTexture);

  bg.anchor.set(0.0, 0.0);
  bg.width = token.w;
  bg.height = token.h;
  bg.tint = color;

  return bg;
}

/**
 * Create a sprite of the beveled texture tinted with a border color.
 * @param {any} token - Token placeable being drawn.
 * @param {any} color - Tint color of the sprite.
 * @param {any} bevelTextureTexture - Pattern texture to display.
 * @returns {any} Sprite sized like the token.
 */
export function _drawTexture(token, color, bevelTextureTexture) {
  const bg = new PIXI.Sprite(bevelTextureTexture);

  bg.anchor.set(0.0, 0.0);
  bg.width = token.w;
  bg.height = token.h;
  bg.tint = color;

  return bg;
}

/**
 * Resolve the inner and outer colors of a token border.
 * @param {any} token - Token placeable to color.
 * @returns {any} Inner and outer colors, or undefined when none apply.
 */
export function colorBorderFaction(token) {
  const colorFrom = ModuleSettings.getColorFrom();

  let color = null;

  if (colorFrom === "token-disposition") {
    const disposition = TokenFactions.dispositionKey(token);

    if (disposition) {
      color = TokenFactions.defaultColors[disposition];
    }
  } else if (colorFrom === "actor-folder-color") {
    if (token.actor && token.actor.folder) {
      color = String(token.actor.folder.color);
    }
  } else {
    // colorFrom === 'custom-disposition'
    const disposition = TokenFactions.dispositionKey(token);
    if (disposition) {
      color = game.settings.get(MODULE_ID, `custom-${disposition}-color`);
    }
  }

  const overrides = {
    CONTROLLED: {
      INT: Color.fromString(ModuleSettings.getControlledColor()),
      EX: Color.fromString(ModuleSettings.getControlledColorEx()),
      INT_S: String(ModuleSettings.getControlledColor()),
      EX_S: String(ModuleSettings.getControlledColorEx()),
    },
    FRIENDLY: {
      INT: Color.fromString(ModuleSettings.getFriendlyColor()),
      EX: Color.fromString(ModuleSettings.getFriendlyColorEx()),
      INT_S: String(ModuleSettings.getFriendlyColor()),
      EX_S: String(ModuleSettings.getFriendlyColorEx()),
    },
    NEUTRAL: {
      INT: Color.fromString(ModuleSettings.getNeutralColor()),
      EX: Color.fromString(ModuleSettings.getNeutralColorEx()),
      INT_S: String(ModuleSettings.getNeutralColor()),
      EX_S: String(ModuleSettings.getNeutralColorEx()),
    },
    HOSTILE: {
      INT: Color.fromString(ModuleSettings.getHostileColor()),
      EX: Color.fromString(ModuleSettings.getHostileColorEx()),
      INT_S: String(ModuleSettings.getHostileColor()),
      EX_S: String(ModuleSettings.getHostileColorEx()),
    },
    PARTY: {
      INT: Color.fromString(ModuleSettings.getPartyColor()),
      EX: Color.fromString(ModuleSettings.getPartyColorEx()),
      INT_S: String(ModuleSettings.getPartyColor()),
      EX_S: String(ModuleSettings.getPartyColorEx()),
    },
    ACTOR_FOLDER_COLOR: {
      INT: Color.fromString(color ? String(color) : DEFAULTS.ACTOR_FOLDER_COLOR_EX),
      EX: Color.fromString(ModuleSettings.getActorFolderColorEx()),
      INT_S: color ? String(color) : DEFAULTS.ACTOR_FOLDER_COLOR_EX,
      EX_S: String(ModuleSettings.getActorFolderColorEx()),
    },
  };

  const isBorderCustom = token.getFactionCustomBorder() || false;

  if (isBorderCustom) {
    const customColorInt = token.getFactionCustomColorInt();
    const customColorExt = token.getFactionCustomColorExt();

    return {
      INT: Color.fromString(String(customColorInt)),
      EX: Color.fromString(String(customColorExt)),
    };
  } else if (colorFrom === "token-disposition") {
    const disPath = CONST.TOKEN_DISPOSITIONS;
    const disposition = token.document.disposition;
    let borderColor;

    if (!game.user?.isGM && token.isOwner) {
      borderColor = overrides.CONTROLLED;
    } else if (token.actor?.hasPlayerOwner) {
      borderColor = overrides.PARTY;
    } else if (disposition === disPath.FRIENDLY) {
      borderColor = overrides.FRIENDLY;
    } else if (disposition === disPath.NEUTRAL) {
      borderColor = overrides.NEUTRAL;
    } else {
      // HOSTILE or others
      borderColor = overrides.HOSTILE;
    }

    return borderColor;
  } else if (colorFrom === "actor-folder-color") {
    return overrides.ACTOR_FOLDER_COLOR;
  } else {
    logger.debug("No color found for token %s", token.document.name);
    return overrides.ACTOR_FOLDER_COLOR; // Fallback
  }
}

/**
 * Read the texture scale of a token when border scaling is enabled.
 * @param {any} token - Token placeable to inspect.
 * @returns {{ textureScaleX: number, textureScaleY: number }} Texture scale factors.
 */
function getTextureScale(token) {
  return ModuleSettings.getScaleBorder()
    ? {
        textureScaleX: token.document.texture.scaleX ?? 1,
        textureScaleY: token.document.texture.scaleY ?? 1,
      }
    : { textureScaleX: 1, textureScaleY: 1 };
}

/**
 * Compute the drawing offsets produced by a scaled token texture.
 * @param {any} token - Token placeable to inspect.
 * @param {number} textureScaleX - Horizontal texture scale.
 * @param {number} textureScaleY - Vertical texture scale.
 * @returns {{ offsetX: number, offsetY: number }} Offsets in pixels.
 */
function getScaledOffsets(token, textureScaleX, textureScaleY) {
  return ModuleSettings.getScaleBorder()
    ? {
        offsetX: (token.w * (1 - textureScaleX)) / 2,
        offsetY: (token.h * (1 - textureScaleY)) / 2,
      }
    : { offsetX: 0, offsetY: 0 };
}
