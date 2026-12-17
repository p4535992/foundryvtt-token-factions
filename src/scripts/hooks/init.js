/**
 * Register services and settings at initialization.
 * @module
 */

import { moduleApi } from "../api.js";
import { MODULE_ID, translationKey } from "../constants.js";
import { TokenFactions } from "../factions.js";
import { HandlebarsHelpers } from "../handlebars-helpers.js";
import { registerModuleApi } from "../module-registry.js";
import { registerSettings } from "../settings.js";
import { registerSocketHandlers } from "../socket/handlers.js";
import { initTokenFlags } from "../token-flags.js";
import { registerFactionHooks } from "./faction.js";

/**
 * Register the keybinding that toggles the faction border of every token of the scene.
 * @returns {void}
 */
function registerKeybindings() {
  game.keybindings?.register(MODULE_ID, "toggle-scene-borders", {
    name: translationKey("keybindings.toggleSceneBorders.name"),
    hint: translationKey("keybindings.toggleSceneBorders.hint"),
    editable: [{ key: "KeyB", modifiers: ["Control", "Shift"] }],
    restricted: true,
    onDown: () => {
      void TokenFactions.toggleSceneTokensBorder();
      return true;
    },
  });
}

/**
 * Register the API, settings, Handlebars helpers, query handlers and faction hooks.
 * @returns {void}
 */
export function onInit() {
  registerModuleApi(moduleApi);
  registerSettings();
  HandlebarsHelpers.register();
  registerSocketHandlers();
  initTokenFlags();
  registerFactionHooks();
  registerKeybindings();
}
