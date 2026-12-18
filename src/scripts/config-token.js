/**
 * Add the faction tab to the token configuration window.
 * @module
 */

/** @import { TokenConfigContext } from "./types.js" */

import { MODULE_ID, MODULE_PATH, translationKey } from "./constants.js";
import { logger } from "./logger.js";
import { getCustomBorderFormValues } from "./token-border-form.js";

/** Space reserved for each tab of the token configuration navigation. */
const TAB_WIDTH = 110;

/**
 * Inject the faction tab when a token configuration window is rendered.
 * @param {any} config - Token configuration application.
 * @param {any} html - Rendered element of the application.
 * @returns {Promise<void>}
 */
export async function renderTokenConfig(config, html) {
  try {
    await renderTokenConfigHandler(config, html);
  } catch (error) {
    logger.error("The faction tab of the token configuration failed to render.", error);
  }
}

/**
 * Build the faction tab and insert it into the token configuration window.
 * @param {any} tokenConfig - Token configuration application.
 * @param {any} html - Rendered element of the application.
 * @returns {Promise<void>}
 */
async function renderTokenConfigHandler(tokenConfig, html) {
  const root = getRootElement(html);
  const tokenDocument = tokenConfig?.document;
  if (!root || !tokenDocument) return;

  const form = root.matches?.("form") ? root : root.querySelector("form");
  const nav = form?.querySelector("nav.sheet-tabs");
  if (!form || !nav || nav.querySelector(`[data-tab="${MODULE_ID}"]`)) return;

  const panel = document.createElement("div");
  panel.classList.add("tab", "scrollable");
  panel.dataset.group = "sheet";
  panel.dataset.tab = MODULE_ID;
  panel.innerHTML = await foundry.applications.handlebars.renderTemplate(
    `${MODULE_PATH}/templates/token-config.hbs`,
    buildContext(tokenDocument),
  );

  nav.append(buildTabLink());
  insertTabPanel(form, panel);
  bindCustomBorderFields(panel);
  widenWindow(tokenConfig, nav);
}

/**
 * Resolve the rendered root element of the application.
 * @param {any} html - Rendered element or jQuery collection of the application.
 * @returns {HTMLElement | null} Root element, or null when the render hook has no element.
 */
function getRootElement(html) {
  if (typeof html?.querySelector === "function") {
    return html;
  }
  return html?.[0] ?? null;
}

/**
 * Build the template context of the faction tab.
 * @param {any} tokenDocument - Token document edited by the configuration window.
 * @returns {TokenConfigContext} Labels and current border values of the token.
 */
function buildContext(tokenDocument) {
  return {
    moduleId: MODULE_ID,
    labels: {
      enableBorder: translationKey("tokeconfig.enableBorder"),
      customBorder: translationKey("tokeconfig.customBorder"),
      customBorderHint: translationKey("tokeconfig.customBorderHint"),
      customColorInt: translationKey("tokeconfig.customColorInt"),
      customColorExt: translationKey("tokeconfig.customColorExt"),
      customFrameOpacity: translationKey("tokeconfig.customFrameOpacity"),
      customBaseOpacity: translationKey("tokeconfig.customBaseOpacity"),
    },
    ...getCustomBorderFormValues(tokenDocument, tokenDocument.object ?? null),
  };
}

/**
 * Build the navigation entry of the faction tab.
 * @returns {HTMLAnchorElement} Tab link handled by the application tab action.
 */
function buildTabLink() {
  const link = document.createElement("a");
  link.dataset.action = "tab";
  link.dataset.group = "sheet";
  link.dataset.tab = MODULE_ID;

  const icon = document.createElement("i");
  icon.className = "fa-solid fa-user-circle";
  icon.inert = true;

  const label = document.createElement("span");
  label.textContent = game.i18n.localize(translationKey("tokeconfig.factions"));

  link.append(icon, label);
  return link;
}

/**
 * Insert the faction panel beside the panels of the other tabs.
 * @param {HTMLFormElement} form - Form of the token configuration window.
 * @param {HTMLElement} panel - Panel of the faction tab.
 * @returns {void}
 */
function insertTabPanel(form, panel) {
  const panels = form.querySelectorAll('.tab[data-group="sheet"]');
  const lastPanel = panels[panels.length - 1];
  if (lastPanel) {
    lastPanel.after(panel);
    return;
  }
  (form.querySelector(".window-content") ?? form).append(panel);
}

/**
 * Enable the custom border fields only while the token uses a custom border.
 * @param {HTMLElement} panel - Panel of the faction tab.
 * @returns {void}
 */
function bindCustomBorderFields(panel) {
  const checkbox = panel.querySelector(`input[name="flags.${MODULE_ID}.customBorder"]`);
  const fields = panel.querySelectorAll("[data-custom-border-field]");
  if (!checkbox || fields.length === 0) return;

  const sync = () => {
    for (const field of fields) field.toggleAttribute("disabled", !checkbox.checked);
  };
  checkbox.addEventListener("change", sync);
  sync();
}

/**
 * Widen the configuration window when the extra tab does not fit.
 * @param {any} tokenConfig - Token configuration application.
 * @param {HTMLElement} nav - Tab navigation of the window.
 * @returns {void}
 */
function widenWindow(tokenConfig, nav) {
  const width = nav.children.length * TAB_WIDTH;
  if (width <= (tokenConfig.position?.width ?? 0)) return;
  tokenConfig.setPosition({ width });
}
