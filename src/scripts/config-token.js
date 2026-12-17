/**
 * Add the faction tab to the token configuration window.
 * @module
 */

import { FLAGS, MODULE_ID, MODULE_PATH, translationKey } from "./constants.js";
import { injectConfig } from "./lib/inject-config.js";
import { isRealBoolean, isRealNumber } from "./lib/lib.js";
import { ModuleSettings } from "./settings.js";

/**
 * Inject the faction tab when a token configuration window is rendered.
 * @param {any} config - Token configuration application.
 * @param {any} html - Rendered content of the application.
 * @returns {Promise<void>}
 */
export async function renderTokenConfig(config, html) {
  await renderTokenConfigHandler(config, html);
}

/**
 * Build the faction tab and append its content to the configuration window.
 * @param {any} tokenConfig - Token configuration application.
 * @param {any} html - Rendered content of the application.
 * @returns {Promise<void>}
 */
async function renderTokenConfigHandler(tokenConfig, html) {
  if (!html) {
    return;
  }

  injectConfig.inject(
    tokenConfig,
    $(html),
    {
      moduleId: MODULE_ID,
      tab: {
        name: MODULE_ID,
        label: game.i18n.localize(translationKey("tokeconfig.factions")),
        icon: "fas fa-user-circle",
      },
    },
    tokenConfig.object,
  );

  const posTab = $(html).find(`.tab[data-tab="${MODULE_ID}"]`);
  const tokenDocument = tokenConfig.document;
  const tokenFlags = tokenDocument.flags[MODULE_ID] || {};

  const data = {
    moduleId: MODULE_ID,
    labels: {
      enableBorder: translationKey("tokeconfig.enableBorder"),
      customBorder: translationKey("tokeconfig.customBorder"),
      customColorInt: translationKey("tokeconfig.customColorInt"),
      customColorExt: translationKey("tokeconfig.customColorExt"),
      customFrameOpacity: translationKey("tokeconfig.customFrameOpacity"),
      customBaseOpacity: translationKey("tokeconfig.customBaseOpacity"),
    },
    enableBorder: isRealBoolean(tokenFlags[FLAGS.FACTION_ENABLE_BORDER])
      ? Boolean(tokenFlags[FLAGS.FACTION_ENABLE_BORDER])
      : false,
    customBorder: isRealBoolean(tokenFlags[FLAGS.FACTION_CUSTOM_BORDER])
      ? Boolean(tokenFlags[FLAGS.FACTION_CUSTOM_BORDER])
      : false,
    customColorInt: tokenFlags[FLAGS.FACTION_CUSTOM_COLOR_INT] || ModuleSettings.getHostileColor(),
    customColorExt: tokenFlags[FLAGS.FACTION_CUSTOM_COLOR_EXT] || ModuleSettings.getHostileColorEx(),
    customFrameOpacity: isRealNumber(tokenFlags[FLAGS.FACTION_CUSTOM_FRAME_OPACITY])
      ? tokenFlags[FLAGS.FACTION_CUSTOM_FRAME_OPACITY]
      : ModuleSettings.getFrameOpacity(),
    customBaseOpacity: isRealNumber(tokenFlags[FLAGS.FACTION_CUSTOM_BASE_OPACITY])
      ? tokenFlags[FLAGS.FACTION_CUSTOM_BASE_OPACITY]
      : ModuleSettings.getBaseOpacity(),
  };

  const insertHTML = await foundry.applications.handlebars.renderTemplate(
    `${MODULE_PATH}/templates/token-config.hbs`,
    data,
  );
  posTab.append(insertHTML);
}
