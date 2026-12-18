/**
 * Add the faction border controls to the token HUD.
 * @module
 */

import { FLAGS, MODULE_ID, MODULE_PATH, translationKey } from "./constants.js";
import { logger } from "./logger.js";
import { ModuleSettings } from "./settings.js";

/** Action registered on the token HUD application of Foundry 14. */
const BORDER_ACTION = "factionBorder";

/**
 * Add the border toggle button when the token HUD is rendered.
 * @param {any} app - Token HUD application.
 * @param {any} html - Rendered element of the application.
 * @param {object} _data - Render data of the application.
 * @returns {void}
 */
export function handleRenderHUD(app, html, _data) {
  addBorderToggle(app, html);
}

/**
 * Resolve the rendered root element of the application.
 * @param {any} html - Rendered element or jQuery collection of the application.
 * @returns {any | null} Root element, or null when the render hook has no element.
 */
function getRootElement(html) {
  if (typeof html?.querySelector === "function") {
    return html;
  }
  return html?.[0] ?? null;
}

/**
 * Insert the border toggle button into the configured HUD column.
 * @param {any} app - Token HUD application.
 * @param {any} html - Rendered element of the application.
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

  const root = getRootElement(html);
  if (!root) {
    return;
  }

  const column = (ModuleSettings.getHudColumn() ?? "right").toLowerCase();
  const position = (ModuleSettings.getHudTopBottom() ?? "bottom").toLowerCase();
  const columnElement = root.querySelector(`.${column}`);
  if (!columnElement) {
    return;
  }

  const factionEnableFlag =
    app.object.document.getFlag(MODULE_ID, FLAGS.FACTION_ENABLE_BORDER) ?? ModuleSettings.getEnableDefault();
  const label = game.i18n.localize(translationKey("label.toggleBorderFaction"));

  const button = document.createElement("button");
  button.type = "button";
  button.classList.add("control-icon", "factionBorder");
  button.classList.toggle("active", Boolean(factionEnableFlag));
  button.dataset.action = BORDER_ACTION;
  button.setAttribute("aria-label", label);
  button.setAttribute("data-tooltip", "");

  const icon = document.createElement("i");
  icon.classList.add("fas", "fa-angry");
  icon.inert = true;
  button.append(icon);

  if (position === "top") {
    columnElement.prepend(button);
  } else {
    columnElement.append(button);
  }

  registerBorderAction(app);
}

/**
 * Register the border action on the rendered HUD application.
 * @param {any} app - Token HUD application.
 * @returns {void}
 */
function registerBorderAction(app) {
  const actions = app?.options?.actions;
  if (!actions || typeof actions !== "object") {
    return;
  }
  actions[BORDER_ACTION] = { handler: handleBorderAction, buttons: [0, 2] };
}

/**
 * Route the left click to the border toggle and the right click to the custom border dialog.
 * @param {PointerEvent} event - Click event of the border toggle button.
 * @param {HTMLElement} target - Border toggle button of the HUD.
 * @returns {Promise<void>}
 */
async function handleBorderAction(event, target) {
  try {
    if (event.button === 2) {
      await toggleCustomBorder.call(this, event, target);
      return;
    }
    await toggleBorder.call(this, event, target);
  } catch (error) {
    logger.error("The faction border HUD action failed.", error);
  }
}

/**
 * Toggle the faction border of every controlled token.
 * @param {PointerEvent} _event - Click event of the border toggle button.
 * @param {HTMLElement} target - Border toggle button of the HUD.
 * @returns {Promise<void>}
 */
async function toggleBorder(_event, target) {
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

  target?.classList.toggle("active", !isBorderEnabled);
}

/**
 * Open the dialog that edits the custom border of the controlled tokens.
 * @param {PointerEvent} _event - Context menu event of the border toggle button.
 * @param {HTMLElement} _target - Border toggle button of the HUD.
 * @returns {Promise<void>}
 */
async function toggleCustomBorder(_event, _target) {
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

  const dialogContent = await foundry.applications.handlebars.renderTemplate(
    `${MODULE_PATH}/templates/custom-border-dialog.hbs`,
    templateData,
  );

  const values = await foundry.applications.api.DialogV2.wait({
    window: { title: game.i18n.localize(translationKey("label.chooseCustomColorToken")) },
    content: dialogContent,
    buttons: [
      {
        action: "apply",
        label: game.i18n.localize(translationKey("label.applyCustomColor")),
        icon: "fa-solid fa-check",
        default: true,
        callback: (_event, button) =>
          readCustomBorderForm(button.form, {
            customBorder: currentCustomBorder,
            customColorInt: currentCustomColorTokenInt,
            customColorExt: currentCustomColorTokenExt,
            customFrameOpacity: currentCustomColorTokenFrameOpacity,
            customBaseOpacity: currentCustomColorTokenBaseOpacity,
          }),
      },
      {
        action: "cancel",
        label: game.i18n.localize(translationKey("label.doNothing")),
        icon: "fa-solid fa-xmark",
        type: "button",
        callback: () => null,
      },
    ],
    rejectClose: false,
  });

  if (!values) {
    return;
  }

  for (const token of canvas.tokens?.controlled ?? []) {
    try {
      await token.setFactionCustomBorder(values.customBorder);
      await token.setFactionCustomColorInt(values.customColorInt);
      await token.setFactionCustomColorExt(values.customColorExt);
      await token.setFactionCustomFrameOpacity(values.customFrameOpacity);
      await token.setFactionCustomBaseOpacity(values.customBaseOpacity);
      token.refresh();
    } catch (error) {
      logger.error("Applying the custom faction border failed.", error);
    }
  }
}

/**
 * Read the custom border dialog form, keeping the current value of every missing field.
 * @param {HTMLFormElement} form - Form of the dialog.
 * @param {{customBorder: boolean, customColorInt: string, customColorExt: string, customFrameOpacity: number, customBaseOpacity: number}} defaults - Values shown by the dialog.
 * @returns {{customBorder: boolean, customColorInt: string, customColorExt: string, customFrameOpacity: number, customBaseOpacity: number}} Values to apply.
 */
function readCustomBorderForm(form, defaults) {
  const checkbox = form.querySelector(`input[data-edit='flags.${MODULE_ID}.customBorder']`);
  const colorInt = form.querySelector(`color-picker[name='flags.${MODULE_ID}.customColorInt'] input[type='text']`);
  const colorExt = form.querySelector(`color-picker[name='flags.${MODULE_ID}.customColorExt'] input[type='text']`);
  const frameOpacity = form.querySelector(
    `range-picker[name='flags.${MODULE_ID}.customFrameOpacity'] input[type='number']`,
  );
  const baseOpacity = form.querySelector(
    `range-picker[name='flags.${MODULE_ID}.customBaseOpacity'] input[type='number']`,
  );

  return {
    customBorder: checkbox?.checked ?? defaults.customBorder,
    customColorInt: colorInt?.value || defaults.customColorInt,
    customColorExt: colorExt?.value || defaults.customColorExt,
    customFrameOpacity: parseFloat(frameOpacity?.value) || defaults.customFrameOpacity,
    customBaseOpacity: parseFloat(baseOpacity?.value) || defaults.customBaseOpacity,
  };
}
