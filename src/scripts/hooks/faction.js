/**
 * Connect token faction behavior to Foundry hooks.
 * @module
 */

import { handleRenderSettingsConfig } from "../config-settings.js";
import { renderTokenConfig } from "../config-token.js";
import { MODULE_ID, translationKey } from "../constants.js";
import { handleRenderHUD } from "../hud.js";
import { logger } from "../logger.js";
import { TokenFactions } from "../factions.js";

let registered = false;

/**
 * Decide whether a token update changes anything that affects its border.
 * @param {any} data - Update payload of the token document.
 * @returns {boolean}
 */
function shouldUpdateToken(data) {
  return (
    foundry.utils.hasProperty(data, "flags") ||
    foundry.utils.hasProperty(data, "height") ||
    foundry.utils.hasProperty(data, "width")
  );
}

/**
 * Redraw every token after one of the module settings changed.
 * @param {any} setting - Setting descriptor received from the updateSetting hook.
 * @returns {void}
 */
function handleUpdateSetting(setting) {
  if (setting.key.startsWith(MODULE_ID)) {
    logger.debug("Faction settings changed. Key: %s to %s", setting.key, setting.value);
    TokenFactions.updateAllTokens();
  }
}

/**
 * Attach a faction to a token that was created on the canvas.
 * @param {any} tokenDocument - Token document that was created.
 * @returns {void}
 */
function handleCreateToken(tokenDocument) {
  if (tokenDocument.object) {
    TokenFactions.setupFactionForToken(tokenDocument.object);
  }
}

/**
 * Redraw a token whose document changed in a way that affects its border.
 * @param {any} tokenDocument - Token document that was updated.
 * @param {any} changes - Update payload of the document.
 * @returns {void}
 */
function handleUpdateToken(tokenDocument, changes) {
  if (shouldUpdateToken(changes) && tokenDocument.object?.faction) {
    tokenDocument.object.faction.updateToken();
  }
}

/**
 * Destroy the faction of a token that was removed from the canvas.
 * @param {any} tokenDocument - Token document that was deleted.
 * @returns {void}
 */
function handleDeleteToken(tokenDocument) {
  if (tokenDocument.object?.faction) {
    tokenDocument.object.faction.destroy();
  }
}

/**
 * Redraw the tokens of an actor folder whose color changed.
 * @param {any} folder - Folder document that was updated.
 * @param {any} changes - Update payload of the document.
 * @returns {void}
 */
function handleUpdateFolder(folder, changes) {
  if (changes.color) {
    logger.debug("Folder color changed, updating tokens in %s", folder.name);
    TokenFactions.updateTokenFolder(folder);
  }
}

/**
 * Redraw a token that refreshed its border or its visibility.
 * @param {any} token - Token placeable that was refreshed.
 * @param {{ refreshBorder?: boolean, refreshVisibility?: boolean, refreshState?: boolean }} [options] - Refresh flags.
 * @returns {void}
 */
function handleRefreshToken(token, options) {
  if (!token.faction) return;

  if (options?.refreshBorder || options?.refreshVisibility) {
    token.faction.updateToken();
    return;
  }

  if (options?.refreshState) {
    token.faction.syncVisibility();
  }
}

/**
 * Add the scene control that toggles the faction border of every token of the scene.
 * @param {Record<string, any>} controls - Scene control groups keyed by control identifier.
 * @returns {void}
 */
function handleGetSceneControlButtons(controls) {
  const tokenTools = controls?.tokens?.tools;
  if (!tokenTools) return;

  tokenTools.toggleFactionBorders = {
    name: "toggleFactionBorders",
    title: translationKey("controls.toggleSceneBorders"),
    icon: "fa-solid fa-user-shield",
    order: Object.keys(tokenTools).length,
    button: true,
    visible: game.user?.isGM ?? false,
    onChange: () => {
      void TokenFactions.toggleSceneTokensBorder();
    },
  };
}

/**
 * Bind the faction hooks once.
 * @returns {void}
 */
export function registerFactionHooks() {
  if (registered) return;
  registered = true;

  Hooks.on("renderSettingsConfig", handleRenderSettingsConfig);
  Hooks.on("updateSetting", handleUpdateSetting);
  Hooks.on("renderTokenConfig", renderTokenConfig);
  Hooks.on("canvasReady", (canvasObject) => TokenFactions.setupTokens(canvasObject));
  Hooks.on("createToken", handleCreateToken);
  Hooks.on("updateToken", handleUpdateToken);
  Hooks.on("deleteToken", handleDeleteToken);
  Hooks.on("updateFolder", handleUpdateFolder);
  Hooks.on("renderTokenHUD", handleRenderHUD);
  Hooks.on("refreshToken", handleRefreshToken);
  Hooks.on("getSceneControlButtons", handleGetSceneControlButtons);
}
