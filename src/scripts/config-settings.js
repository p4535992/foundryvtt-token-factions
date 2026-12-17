/**
 * Add color pickers to the color settings of the module.
 * @module
 */

import { MODULE_ID, SETTINGS } from "./constants.js";
import { ModuleSettings } from "./settings.js";

/**
 * Append a native color picker beside every color setting of the module.
 * @param {unknown} _app - Settings configuration application.
 * @param {any} html - Rendered content of the application.
 * @returns {void}
 */
export function handleRenderSettingsConfig(_app, html) {
  const root = $(html);
  const colorSettings = [
    [SETTINGS.NEUTRAL_COLOR, ModuleSettings.getNeutralColor()],
    [SETTINGS.FRIENDLY_COLOR, ModuleSettings.getFriendlyColor()],
    [SETTINGS.HOSTILE_COLOR, ModuleSettings.getHostileColor()],
    [SETTINGS.CONTROLLED_COLOR, ModuleSettings.getControlledColor()],
    [SETTINGS.PARTY_COLOR, ModuleSettings.getPartyColor()],
    [SETTINGS.NEUTRAL_COLOR_EX, ModuleSettings.getNeutralColorEx()],
    [SETTINGS.FRIENDLY_COLOR_EX, ModuleSettings.getFriendlyColorEx()],
    [SETTINGS.HOSTILE_COLOR_EX, ModuleSettings.getHostileColorEx()],
    [SETTINGS.CONTROLLED_COLOR_EX, ModuleSettings.getControlledColorEx()],
    [SETTINGS.PARTY_COLOR_EX, ModuleSettings.getPartyColorEx()],
    [SETTINGS.ACTOR_FOLDER_COLOR_EX, ModuleSettings.getActorFolderColorEx()],
  ];

  for (const [key, value] of colorSettings) {
    root
      .find(`[name="${MODULE_ID}.${key}"]`)
      .parent()
      .append(`<input type="color" value="${value}" data-edit="${MODULE_ID}.${key}">`);
  }
}
