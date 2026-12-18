/**
 * Read the custom border values shown by the token configuration and the token HUD dialog.
 * @module
 */

/** @import { TokenBorderFormValues } from "./types.js" */

import { FLAGS, MODULE_ID } from "./constants.js";
import { isRealBoolean, isRealNumber } from "./lib/lib.js";
import { colorBorderFaction, getBaseOpacity, getFrameOpacity } from "./render.js";
import { ModuleSettings } from "./settings.js";

/**
 * Read the custom border values of a token, falling back to the border values the token draws.
 * Without a token placeable, as in the prototype token configuration, the configured hostile colors are used.
 * @param {any} document - Token document that stores the flags.
 * @param {any | null} [token] - Token placeable used to resolve the effective border values.
 * @returns {TokenBorderFormValues} Values shown by the token configuration and the HUD dialog.
 */
export function getCustomBorderFormValues(document, token = null) {
  const flags = document?.flags?.[MODULE_ID] ?? {};
  const colors = token ? colorBorderFaction(token) : null;
  const colorInt = colors?.INT_S ?? ModuleSettings.getHostileColor();
  const colorExt = colors?.EX_S ?? ModuleSettings.getHostileColorEx();

  return {
    enableBorder: isRealBoolean(flags[FLAGS.FACTION_ENABLE_BORDER])
      ? Boolean(flags[FLAGS.FACTION_ENABLE_BORDER])
      : ModuleSettings.getEnableDefault(),
    customBorder: isRealBoolean(flags[FLAGS.FACTION_CUSTOM_BORDER])
      ? Boolean(flags[FLAGS.FACTION_CUSTOM_BORDER])
      : false,
    colorInt: flags[FLAGS.FACTION_CUSTOM_COLOR_INT] || colorInt,
    colorExt: flags[FLAGS.FACTION_CUSTOM_COLOR_EXT] || colorExt,
    frameOpacity: isRealNumber(flags[FLAGS.FACTION_CUSTOM_FRAME_OPACITY])
      ? flags[FLAGS.FACTION_CUSTOM_FRAME_OPACITY]
      : token
        ? getFrameOpacity(token)
        : ModuleSettings.getFrameOpacity(),
    baseOpacity: isRealNumber(flags[FLAGS.FACTION_CUSTOM_BASE_OPACITY])
      ? flags[FLAGS.FACTION_CUSTOM_BASE_OPACITY]
      : token
        ? getBaseOpacity(token)
        : ModuleSettings.getBaseOpacity(),
  };
}
