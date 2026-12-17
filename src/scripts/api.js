/**
 * Expose the client API and track its initialization.
 * @module
 */

/** @import { LifecycleStatus, ModuleStatus, SettingsView } from "./types.js" */

import { FLAGS, getModuleVersion, MODULE_ID, MODULE_TITLE } from "./constants.js";
import { logger } from "./logger.js";
import { isStringEquals } from "./lib/lib.js";
import { colorBorderFaction } from "./render.js";
import { ModuleSettings } from "./settings.js";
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
