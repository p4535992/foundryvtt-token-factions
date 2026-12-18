/**
 * Add color pickers to the color settings of the module.
 * @module
 */

import { MODULE_ID, SETTINGS } from "./constants.js";
import { ModuleSettings } from "./settings.js";

/**
 * Append a native color picker beside every color setting of the module.
 * @param {unknown} _app - Settings configuration application.
 * @param {any} html - Rendered element of the application.
 * @returns {void}
 */
export function handleRenderSettingsConfig(_app, html) {
  const root = getRootElement(html);
  if (!root) return;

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
    const name = `${MODULE_ID}.${key}`;
    const textInput = root.querySelector(`input[name="${name}"]`);
    const container = textInput?.closest(".form-fields") ?? textInput?.parentElement;
    if (!container || container.querySelector(`input[type="color"][data-edit="${name}"]`)) continue;

    const picker = document.createElement("input");
    picker.type = "color";
    picker.value = toColorInputValue(value);
    picker.dataset.edit = name;
    picker.setAttribute("aria-label", getFieldLabel(textInput, container) ?? name);
    picker.addEventListener("input", () => {
      textInput.value = picker.value;
      textInput.dispatchEvent(new Event("change", { bubbles: true }));
    });
    textInput.addEventListener("input", () => {
      picker.value = toColorInputValue(textInput.value);
    });
    container.append(picker);
  }
}

/**
 * Resolve the rendered root element of the settings application.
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
 * Read the visible label of a settings row.
 * @param {HTMLElement | null} input - Text input of the setting.
 * @param {HTMLElement} container - Field container of the setting.
 * @returns {string | null} Label text, or null when the row has no label.
 */
function getFieldLabel(input, container) {
  const label = input?.labels?.[0] ?? container.closest(".form-group")?.querySelector("label");
  const text = label?.textContent?.trim();
  return text ? text : null;
}

/**
 * Convert a color setting into a value accepted by a native color input.
 * @param {any} value - Stored color setting.
 * @returns {string} Six-digit hexadecimal color.
 */
function toColorInputValue(value) {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(value ?? "").trim());
  if (!match) return "#000000";
  const hex = match[1];
  if (hex.length === 6) return `#${hex}`;
  return `#${hex
    .split("")
    .map((character) => character + character)
    .join("")}`;
}
