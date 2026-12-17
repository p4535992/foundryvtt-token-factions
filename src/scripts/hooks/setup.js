/**
 * Install wrappers and initialize client diagnostics.
 * @module
 */

import { initializeSettings } from "../settings.js";
import { TokenFactions } from "../factions.js";
import { registerConfiguredWrappers } from "../wrappers.js";

/**
 * Register configured wrappers, initialize client diagnostics and load the faction resources.
 * @returns {Promise<void>}
 */
export async function onSetup() {
  initializeSettings();
  registerConfiguredWrappers();
  await TokenFactions.onInit();
}
