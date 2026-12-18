/**
 * Exercise border rendering, shape resolution and visibility rules.
 * @module
 */

import assert from "node:assert/strict";
import test from "node:test";
import { MODULE_ID } from "../src/scripts/constants.js";
import {
  colorBorderFaction,
  drawBorderFaction,
  drawHexBorder,
  getBaseOpacity,
  getFrameOpacity,
  resolveBorderShape,
  shouldSkipDrawing,
} from "../src/scripts/render.js";

/** Settings returned by the fake Foundry settings collection. */
const DEFAULT_SETTINGS = Object.freeze({
  "enable-default": true,
  "color-from": "token-disposition",
  "base-opacity": 0.5,
  fillTexture: true,
  "frame-style": "flat",
  "frame-opacity": 1,
  removeBorders: "0",
  permanentBorder: false,
  borderWidth: 4,
  borderGridScale: false,
  borderOffset: 0,
  circleBorders: false,
  scaleBorder: false,
  controlledColor: "#FF9829",
  controlledColorEx: "#000000",
  hostileColor: "#E72124",
  hostileColorEx: "#000000",
  friendlyColor: "#43DFDF",
  friendlyColorEx: "#000000",
  neutralColor: "#F1D836",
  neutralColorEx: "#000000",
  partyColor: "#33BC4E",
  partyColorEx: "#000000",
  actorFolderColorEx: "#000000",
});

/** Settings of the fake Foundry environment. */
let settings = { ...DEFAULT_SETTINGS };
/** Hexagonal grid flag of the fake canvas. */
let hexagonalGrid = false;

class FakeGraphics {
  constructor() {
    this.calls = [];
    this.alpha = 1;
    this.zIndex = 0;
    this.destroyed = false;
  }

  beginFill(color, alpha) {
    this.calls.push({ name: "beginFill", color, alpha });
    return this;
  }

  lineStyle(width, color, alpha) {
    this.calls.push({ name: "lineStyle", width, color, alpha });
    return this;
  }

  drawEllipse(x, y, radiusX, radiusY) {
    this.calls.push({ name: "drawEllipse", x, y, radiusX, radiusY });
    return this;
  }

  drawPolygon(polygon) {
    this.calls.push({ name: "drawPolygon", polygon });
    return this;
  }

  drawRoundedRect(x, y, width, height, radius) {
    this.calls.push({ name: "drawRoundedRect", x, y, width, height, radius });
    return this;
  }

  beginTextureFill(options) {
    this.calls.push({ name: "beginTextureFill", options });
    return this;
  }

  endFill() {
    this.calls.push({ name: "endFill" });
    return this;
  }

  destroy() {
    this.destroyed = true;
  }
}

class FakeContainer {
  constructor() {
    this.children = [];
    this.visible = true;
    this.zIndex = 0;
    this.name = "";
    this.position = {
      x: 0,
      y: 0,
      set(x, y) {
        this.x = x;
        this.y = y;
      },
    };
  }

  addChild(child) {
    this.children.push(child);
    return child;
  }

  removeChildren() {
    const removed = this.children;
    this.children = [];
    return removed;
  }
}

class FakePolygon {
  constructor(points) {
    this.points = points;
  }
}

class FakeCircle {
  constructor(radius) {
    this.radius = radius;
  }
}

class FakeEllipse {
  constructor(radiusX, radiusY) {
    this.radiusX = radiusX;
    this.radiusY = radiusY;
  }
}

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
 * Install the Foundry globals used by the rendering module.
 * @param {import("node:test").TestContext} t
 */
function installEnvironment(t) {
  const previous = {
    game: globalThis.game,
    PIXI: globalThis.PIXI,
    Color: globalThis.Color,
    CONST: globalThis.CONST,
    CONFIG: globalThis.CONFIG,
    canvas: globalThis.canvas,
  };
  settings = { ...DEFAULT_SETTINGS };
  hexagonalGrid = false;
  globalThis.game = {
    user: { isGM: true },
    settings: {
      get(namespace, key) {
        assert.equal(namespace, MODULE_ID);
        return settings[key];
      },
    },
  };
  globalThis.PIXI = {
    Graphics: FakeGraphics,
    Container: FakeContainer,
    Polygon: FakePolygon,
    Circle: FakeCircle,
    Ellipse: FakeEllipse,
    Texture: { EMPTY: {} },
  };
  globalThis.Color = FakeColor;
  globalThis.CONST = {
    GRID_TYPES: { HEXEVENQ: 2, HEXEVENR: 3, HEXODDQ: 4, HEXODDR: 5 },
    TOKEN_DISPOSITIONS: { HOSTILE: -1, NEUTRAL: 0, FRIENDLY: 1 },
  };
  globalThis.CONFIG = { Canvas: { objectBorderThickness: 4 } };
  globalThis.canvas = {
    grid: {
      get isHexagonal() {
        return hexagonalGrid;
      },
      type: 1,
    },
    dimensions: { size: 100 },
  };
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
}

/**
 * Create a token placeable double with a faction container.
 * @param {Record<string, any>} [overrides]
 * @returns {any}
 */
function createToken(overrides = {}) {
  const container = new FakeContainer();
  return {
    name: "Token",
    x: 0,
    y: 0,
    w: 100,
    h: 100,
    visible: true,
    isVisible: true,
    isOwner: true,
    controlled: false,
    shape: new FakePolygon([0, 0, 100, 0, 100, 100, 0, 100]),
    document: {
      name: "Token",
      x: 0,
      y: 0,
      disposition: 1,
      texture: { scaleX: 1, scaleY: 1 },
      getFlag: () => undefined,
      setFlag: async () => {},
    },
    faction: { container },
    getFactionEnableBorder: () => true,
    getFactionCustomBorder: () => false,
    getFactionCustomColorInt: () => "#000000",
    getFactionCustomColorExt: () => "#000000",
    getFactionCustomFrameOpacity: () => 0.5,
    getFactionCustomBaseOpacity: () => 0.5,
    ...overrides,
  };
}

/** Hexagon shape of a one-cell token on a hexagonal grid. */
const HEXAGON_POINTS = [50, 0, 100, 25, 100, 75, 50, 100, 0, 75, 0, 25];

test("a token placed at the canvas origin still receives its border", (t) => {
  installEnvironment(t);
  const token = createToken();

  test("the hexagon border scales a copy of the token shape without changing it", (t) => {
    installEnvironment(t);
    settings.scaleBorder = true;
    const token = createToken({
      shape: new FakePolygon([...HEXAGON_POINTS]),
      document: {
        name: "Token",
        x: 0,
        y: 0,
        disposition: 1,
        texture: { scaleX: 0.5, scaleY: 0.5 },
      },
    });
    const borderColor = { INT: new FakeColor("#43DFDF"), EX: new FakeColor("#000000") };

    const first = new FakeGraphics();
    drawHexBorder(token, borderColor, first, false, 4, 0, 1, 0.5);
    const second = new FakeGraphics();
    drawHexBorder(token, borderColor, second, false, 4, 0, 1, 0.5);

    assert.deepEqual(token.shape.points, HEXAGON_POINTS);

    const firstPolygon = first.calls.find((call) => call.name === "drawPolygon").polygon;
    const secondPolygon = second.calls.find((call) => call.name === "drawPolygon").polygon;
    assert.notEqual(firstPolygon, token.shape);
    assert.notEqual(firstPolygon, secondPolygon);
    assert.deepEqual(firstPolygon.points, [50, 25, 75, 37.5, 75, 62.5, 50, 75, 25, 62.5, 25, 37.5]);
    assert.deepEqual(secondPolygon.points, firstPolygon.points);
  });

  test("the hexagon border moves its points toward the center by the configured offset", (t) => {
    installEnvironment(t);
    const token = createToken({ shape: new FakePolygon([...HEXAGON_POINTS]) });
    const borderColor = { INT: new FakeColor("#43DFDF"), EX: new FakeColor("#000000") };
    const graphics = new FakeGraphics();

    drawHexBorder(token, borderColor, graphics, false, 4, 10, 1, 0.5);

    const polygon = graphics.calls.find((call) => call.name === "drawPolygon").polygon;
    assert.deepEqual(token.shape.points, HEXAGON_POINTS);
    assert.ok(Math.abs(polygon.points[0] - 50) < 1e-9);
    assert.ok(Math.abs(polygon.points[1] - 10) < 1e-9);
    for (let index = 0; index < polygon.points.length; index += 2) {
      const distance = Math.hypot(polygon.points[index] - 50, polygon.points[index + 1] - 50);
      const original = Math.hypot(HEXAGON_POINTS[index] - 50, HEXAGON_POINTS[index + 1] - 50);
      assert.ok(distance < original);
    }
  });

  test("frame and fill opacity keep an explicit zero", (t) => {
    installEnvironment(t);
    settings["frame-opacity"] = 0;
    settings["base-opacity"] = 0;
    const token = createToken();

    assert.equal(getFrameOpacity(token), 0);
    assert.equal(getBaseOpacity(token), 0);

    drawBorderFaction(token);
    const graphics = token.faction.container.children[0];
    assert.equal(graphics.alpha, 0);
    assert.equal(graphics.calls.find((call) => call.name === "beginFill").alpha, 0);
  });

  test("the border color follows the disposition of the token", (t) => {
    installEnvironment(t);
    const token = createToken();

    const borderColor = colorBorderFaction(token);

    assert.equal(borderColor.INT_S, "#43DFDF");
    assert.equal(borderColor.EX_S, "#000000");
  });

  drawBorderFaction(token);

  assert.equal(token.faction.container.visible, true);
  assert.equal(token.faction.container.alpha, 1);
  assert.equal(token.faction.container.children.length, 1);
  assert.equal(token.faction.container.position.x, 0);
  assert.equal(token.faction.container.position.y, 0);
});

test("a hidden token does not receive a border", (t) => {
  installEnvironment(t);
  const token = createToken({ isVisible: false, visible: false });

  assert.equal(shouldSkipDrawing(token), true);
  drawBorderFaction(token);
  assert.equal(token.faction.container.visible, false);
  assert.equal(token.faction.container.children.length, 0);
});

test("a token hidden from the players draws its border at half opacity for the game master", (t) => {
  installEnvironment(t);
  const token = createToken({
    document: {
      name: "Token",
      x: 0,
      y: 0,
      disposition: 1,
      hidden: true,
      texture: { scaleX: 1, scaleY: 1 },
    },
  });

  drawBorderFaction(token);

  assert.equal(token.faction.container.visible, true);
  assert.equal(token.faction.container.alpha, 0.5);
  assert.equal(token.faction.container.children.length, 1);
});

test("the border shape follows the shape of the token", (t) => {
  installEnvironment(t);

  assert.equal(resolveBorderShape(createToken({ shape: new FakePolygon(HEXAGON_POINTS) })), "hex");
  assert.equal(resolveBorderShape(createToken()), "square");
  assert.equal(resolveBorderShape(createToken({ shape: new FakeCircle(50) })), "circle");
  assert.equal(resolveBorderShape(createToken({ shape: new FakeEllipse(50, 50) })), "circle");

  settings.circleBorders = true;
  assert.equal(resolveBorderShape(createToken({ shape: new FakePolygon(HEXAGON_POINTS) })), "circle");
  settings.circleBorders = false;

  hexagonalGrid = true;
  assert.equal(resolveBorderShape(createToken({ shape: null })), "hex");
  hexagonalGrid = false;
  assert.equal(resolveBorderShape(createToken({ shape: null })), "square");
});
