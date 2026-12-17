/**
 * Register services and settings at initialization.
 * @module
 */

import { moduleApi } from "../api.js";
import { HandlebarsHelpers } from "../handlebars-helpers.js";
import { registerModuleApi } from "../module-registry.js";
import { registerSettings } from "../settings.js";
import { registerSocketHandlers } from "../socket/handlers.js";
import { initTokenFlags } from "../token-flags.js";
import { registerFactionHooks } from "./faction.js";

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
}
