/**
 * Add the faction border controls to the token HUD.
 * @module
 */

import { FLAGS, MODULE_ID, MODULE_PATH, translationKey } from "./constants.js";
import { logger } from "./logger.js";
import { ModuleSettings } from "./settings.js";

/**
 * Add the border toggle button when the token HUD is rendered.
 * @param {any} app - Token HUD application.
 * @param {any} html - Rendered content of the application.
 * @param {object} _data - Render data of the application.
 * @returns {void}
 */
export function handleRenderHUD(app, html, _data) {
  addBorderToggle(app, html);
}

/**
 * Insert the border toggle button into the configured HUD column.
 * @param {any} app - Token HUD application.
 * @param {any} html - Rendered content of the application.
 * @returns {void}
 */
function addBorderToggle(app, html) {
  if (!game.user?.isGM) {
    return;
  }

  if (!ModuleSettings.getHudEnable()) {
    return;
  }

  if (!app?.object?.document) {
    return;
  }

  const factionEnableFlag =
    app.object.document.getFlag(MODULE_ID, FLAGS.FACTION_ENABLE_BORDER) ?? ModuleSettings.getEnableDefault();

  const borderButton = `
    <button type="button" class="control-icon factionBorder ${factionEnableFlag ? "active" : ""}"
      title="Toggle Faction Border"> 
        <i class="fas fa-angry"></i>
    </button>
    `;

  const settingHudColClass = ModuleSettings.getHudColumn() ?? "right";
  const settingHudTopBottomClass = ModuleSettings.getHudTopBottom() ?? "bottom";

  const buttonPos = "." + settingHudColClass.toLowerCase();

  const col = $(html).find(buttonPos);
  if (settingHudTopBottomClass.toLowerCase() === "top") {
    col.prepend(borderButton);
  } else {
    col.append(borderButton);
  }

  $(html).find(".factionBorder").on("click", toggleBorder.bind(app));
  $(html).find(".factionBorder").on("contextmenu", toggleCustomBorder.bind(app));
}

/**
 * Toggle the faction border of every controlled token.
 * @param {any} event - Click event of the border toggle button.
 * @returns {Promise<void>}
 */
async function toggleBorder(event) {
  const isBorderEnabled =
    this.object?.document.getFlag(MODULE_ID, FLAGS.FACTION_ENABLE_BORDER) ?? ModuleSettings.getEnableDefault();

  for (const token of canvas.tokens?.controlled ?? []) {
    try {
      await token.document.setFlag(MODULE_ID, FLAGS.FACTION_ENABLE_BORDER, !isBorderEnabled);
      token.refresh();
    } catch (error) {
      logger.error("Toggling the faction border failed.", error);
    }
  }

  if (event.currentTarget) {
    event.currentTarget.classList.toggle("active", !isBorderEnabled);
  }
}

/**
 * Open the dialog that edits the custom border of the controlled tokens.
 * @param {any} _event - Context menu event of the border toggle button.
 * @returns {Promise<void>}
 */
async function toggleCustomBorder(_event) {
  const tokenTmp = this.object;
  if (!tokenTmp) {
    return;
  }

  const currentCustomBorder = tokenTmp.getFactionCustomBorder() ?? false;

  const currentCustomColorTokenInt = tokenTmp.document.getFlag(MODULE_ID, FLAGS.FACTION_CUSTOM_COLOR_INT) || "#000000";

  const currentCustomColorTokenExt = tokenTmp.document.getFlag(MODULE_ID, FLAGS.FACTION_CUSTOM_COLOR_EXT) || "#000000";

  const currentCustomColorTokenFrameOpacity =
    tokenTmp.document.getFlag(MODULE_ID, FLAGS.FACTION_CUSTOM_FRAME_OPACITY) || 0.5;

  const currentCustomColorTokenBaseOpacity =
    tokenTmp.document.getFlag(MODULE_ID, FLAGS.FACTION_CUSTOM_BASE_OPACITY) || 0.5;

  // Prepare template data
  const templateData = {
    moduleId: MODULE_ID,
    labels: {
      customBorder: translationKey("tokeconfig.customBorder"),
      customColorInt: translationKey("tokeconfig.customColorInt"),
      customColorExt: translationKey("tokeconfig.customColorExt"),
      customFrameOpacity: translationKey("tokeconfig.customFrameOpacity"),
      customBaseOpacity: translationKey("tokeconfig.customBaseOpacity"),
    },
    currentCustomBorder,
    currentCustomColorTokenInt,
    currentCustomColorTokenExt,
    currentCustomColorTokenFrameOpacity,
    currentCustomColorTokenBaseOpacity,
  };

  // Render the template
  const dialogContent = await foundry.applications.handlebars.renderTemplate(
    `${MODULE_PATH}/templates/custom-border-dialog.hbs`,
    templateData,
  );

  const dialog = new Dialog({
    title: game.i18n.localize(translationKey("label.chooseCustomColorToken")),
    content: dialogContent,
    buttons: {
      yes: {
        label: game.i18n.localize(translationKey("label.applyCustomColor")),
        callback: async (html) => {
          const newCurrentCustomBorder = $(html).find(`input[data-edit='flags.${MODULE_ID}.customBorder']`)[0]?.checked;
          const newCurrentCustomColorTokenInt =
            $(html).find(`color-picker[name='flags.${MODULE_ID}.customColorInt'] input[type='text']`)[0]?.value ||
            currentCustomColorTokenInt;
          const newCurrentCustomColorTokenExt =
            $(html).find(`color-picker[name='flags.${MODULE_ID}.customColorExt'] input[type='text']`)[0]?.value ||
            currentCustomColorTokenExt;
          const newCurrentCustomColorTokenFrameOpacity =
            parseFloat(
              $(html).find(`range-picker[name='flags.${MODULE_ID}.customFrameOpacity'] input[type='number']`)[0]?.value,
            ) || currentCustomColorTokenFrameOpacity;
          const newCurrentCustomColorTokenBaseOpacity =
            parseFloat(
              $(html).find(`range-picker[name='flags.${MODULE_ID}.customBaseOpacity'] input[type='number']`)[0]?.value,
            ) || currentCustomColorTokenBaseOpacity;

          for (const token of canvas.tokens?.controlled ?? []) {
            await token.setFactionCustomBorder(newCurrentCustomBorder);
            await token.setFactionCustomColorInt(newCurrentCustomColorTokenInt);
            await token.setFactionCustomColorExt(newCurrentCustomColorTokenExt);
            await token.setFactionCustomFrameOpacity(newCurrentCustomColorTokenFrameOpacity);
            await token.setFactionCustomBaseOpacity(newCurrentCustomColorTokenBaseOpacity);
            token.refresh();
          }
        },
      },
      no: {
        label: game.i18n.localize(translationKey("label.doNothing")),
        callback: () => {
          // Do nothing
        },
      },
    },
    default: "no",
  });
  dialog.render(true);
}
