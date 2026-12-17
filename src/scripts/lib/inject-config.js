/**
 * Inject module fields and tabs into Foundry configuration windows.
 * @module
 */

/**
 * Description of one injected field.
 * @typedef {object} InjectElementData
 * @property {string} [label] - Field label.
 * @property {string} [notes] - Help text shown under the field.
 * @property {string} [units] - Unit appended to the label.
 * @property {string} type - Field type such as text, number, checkbox, select, range, color or custom.
 * @property {any} [default] - Fallback value when the flag is unset.
 * @property {string} [placeholder] - Placeholder of a text or number field.
 * @property {number} [min] - Minimum value of a numeric field.
 * @property {number} [max] - Maximum value of a numeric field.
 * @property {number} [step] - Step of a numeric field.
 * @property {Record<string, string>} [options] - Options of a select field.
 * @property {string} [dType] - Data type attribute of the input.
 * @property {string} [html] - Raw HTML of a custom field.
 */

/**
 * Description of the tab and fields injected into a configuration window.
 * @typedef {object} InjectData
 * @property {string} moduleId - Module identifier used by the flag paths.
 * @property {string | any} [inject] - Optional injection point.
 * @property {{ name: string, label: string, icon: string, width?: number }} [tab] - Tab to create.
 */

/**
 * Document whose configuration window receives an injected tab.
 * @typedef {object} QuickInjectDoc
 * @property {string} documentName - Document name used to build the render hook.
 * @property {string} [inject] - Optional injection point.
 */

/**
 * Helper that injects module fields and tabs into configuration windows.
 */
export const injectConfig = {
  /**
   * Inject the configured fields and tab into a rendered configuration window.
   * @param {any} app - Configuration application that receives the tab.
   * @param {any} html - Rendered content of the application.
   * @param {InjectData} data - Tab and field definitions.
   * @param {any} [object] - Document that stores the injected flags.
   * @returns {any} Injected fields, or undefined when nothing was injected.
   */
  inject: function injectConfig(app, html, data, object) {
    this._generateTabStruct(app, html, data, object);
    const tabSize = data.tab?.width ?? 110;
    object = object || app.object;
    const moduleId = data.moduleId;

    let injectHtmlString = "";

    for (const [k, v] of Object.entries(data)) {
      if (k === "moduleId" || k === "inject" || k === "tab") continue;
      const elemData = v;
      const flag = "flags." + moduleId + "." + (k || "");
      const flagValue = object?.getFlag(moduleId, k) ?? elemData.default ?? getDefaultFlag(elemData.type);
      const notes = elemData.notes ? `<p class="notes">${elemData.notes}</p>` : "";
      const label = elemData.units
        ? elemData.label + `<span class="units"> (${elemData.units})</span>`
        : elemData.label;

      switch (elemData.type) {
        case "text":
          injectHtmlString += `<div class="form-group">
                        <label for="${k}">${label || ""}</label>
                            <input type="text" name="${flag}" ${
                              elemData.dType ? `data-dtype="${elemData.dType}"` : ""
                            } value="${flagValue}" placeholder="${elemData.placeholder || ""}">${notes}
                    </div>`;
          break;
        case "number":
          injectHtmlString += `<div class="form-group">
                        <label for="${k}">${label || ""}</label>
                            <input type="number" name="${flag}" min="${elemData.min}" max="${elemData.max}" step="${
                              elemData.step ?? 1
                            }" value="${flagValue}" placeholder="${elemData.placeholder || ""}">${notes}
                    </div>`;
          break;
        case "checkbox":
          injectHtmlString += `<div class="form-group">
                        <label for="${k}">${label || ""}</label>
                            <input type="checkbox" name="${flag}" ${flagValue ? "checked" : ""}>${notes}
                    </div>`;
          break;
        case "select":
          injectHtmlString += `<div class="form-group">
                        <label for="${k}">${label || ""}</label>
                            <select name="${flag}" ${elemData.dType ? `data-dtype="${elemData.dType}"` : ""}>`;
          for (const [i, j] of Object.entries(elemData.options || {})) {
            injectHtmlString += `<option value="${i}" ${String(flagValue) === i ? "selected" : ""}>${j}</option>`;
          }
          injectHtmlString += `</select>${notes}
                    </div>`;
          break;
        case "range":
          injectHtmlString += `<div class="form-group">
            <label>${label || ""}</label>
            <div class="form-fields">
                <range-picker name="${flag}" value="${flagValue}" min="${elemData.min}" max="${
                  elemData.max
                }" step="${elemData.step ?? 1}"></range-picker>
            </div>${notes}
          </div>`;
          break;
        case "color":
          injectHtmlString += `<div class="form-group">
            <label>${label || ""}</label>
            <div class="form-fields">
                <color-picker name="${flag}" value="${flagValue}"></color-picker>
            </div>${notes}
          </div>`;
          break;
        case "custom":
          injectHtmlString += elemData.html || "";
          break;
      }

      if (elemData.type?.includes("filepicker")) {
        const fpType = elemData.type.split(".")[1] || "imagevideo";
        injectHtmlString += `<div class="form-group">
          <label>${label || ""}</label>
          <div class="form-fields">     
              <file-picker name="${flag}" type="${fpType}" value="${flagValue}"></file-picker>
          </div>${notes}
        </div>`;
      }
    }

    const injectHtml = $(injectHtmlString);
    const tabs = $(html).find(".sheet-tabs").first();

    if (data.tab) {
      // Inject tab header
      const navHeader = _createTabHeader(tabs, data.tab.name, data.tab.label || "", data.tab.icon || "");
      tabs.append(navHeader);

      // Inject tab content
      const injectPoint = html.find(".window-content > .tab").last();
      const injectTab = _createTabContent(injectPoint, data.tab.name);
      injectPoint.after(injectTab);

      injectTab.append(injectHtml);

      // If no tab is currently active, make the newly injected tab the active one
      if (!tabs.find(".active").length) {
        navHeader.addClass("active");
        injectTab.addClass("active");
      }

      app?.setPosition({
        height: "auto",
        width: tabs.children().length * tabSize,
      });

      return injectHtml;
    }

    if (app)
      app?.setPosition({
        height: "auto",
        width: tabs.children().length * tabSize,
      });

    return injectHtml;

    /**
     * Build the navigation entry of the injected tab.
     * @param {any} tabs - Navigation container of the window.
     * @param {string} name - Tab identifier.
     * @param {string} label - Localized tab label.
     * @param {string} icon - Icon class of the tab.
     * @returns {any} Navigation entry.
     */
    function _createTabHeader(tabs, name, label, icon) {
      return $(`
      <a data-action="tab" data-group="sheet" data-tab="${name}">
        <i class="${icon}" inert></i> 
        <Span>${label}</span>
      </a>`);
    }

    /**
     * Build the content container of the injected tab.
     * @param {any} injectPoint - Element after which the tab is inserted.
     * @param {string} name - Tab identifier.
     * @returns {any} Empty tab container.
     */
    function _createTabContent(injectPoint, name) {
      const tabContainer = `<div class="tab scrollable" data-group="sheet" data-tab="${name}"></div>`;
      const $tab = $(tabContainer);
      return $tab;
    }

    /**
     * Read the fallback value of an injected field type.
     * @param {string} inputType - Type of the injected field.
     * @returns {any} Fallback value.
     */
    function getDefaultFlag(inputType) {
      switch (inputType) {
        case "number":
          return 0;
        case "checkbox":
          return false;
      }
      return "";
    }
  },

  /**
   * Inject the same fields into the configuration window of one or more documents.
   * @param {QuickInjectDoc | QuickInjectDoc[]} injectData - Documents to extend.
   * @param {InjectData} data - Tab and field definitions.
   * @returns {void}
   */
  quickInject: function quickInject(injectData, data) {
    const docs = Array.isArray(injectData) ? injectData : [injectData];
    for (const doc of docs) {
      const newData = { ...data }; // Clone data to avoid modification across hooks
      if (doc.inject) {
        newData.inject = doc.inject;
      }
      Hooks.on(`render${doc.documentName}Config`, (app, html) => {
        injectConfig.inject(app, html, newData);
      });
    }
  },

  /**
   * Create the tab structure of a window that has no tabs yet.
   * @param {any} app - Configuration application that receives the tabs.
   * @param {any} html - Rendered content of the application.
   * @param {InjectData} data - Tab and field definitions.
   * @param {any} [_object] - Document that stores the injected flags.
   * @returns {void}
   */
  _generateTabStruct: function _generateTabStruct(app, html, data, _object) {
    const isTabs = $(html).find(".sheet-tabs").length > 0;
    const useTabs = data.tab;
    if (isTabs || !useTabs) return;
    const tabSize = data.tab?.width || 110;
    const layer = app?.object?.layer?.options?.name;
    const icon = $(".main-controls").find(`li[data-canvas-layer="${layer}"]`).find("i").attr("class");

    const $tabs = $(`
      <nav class="sheet-tabs tabs">
        <a class="item " data-tab="basic">
          <i class="${icon}"></i> ${game.i18n.localize("LIGHT.HeaderBasic")}
        </a>
      </nav>
      <div class="tab " data-tab="basic"></div>`);

    const form = $(html).find("form").first();
    if ($tabs.length > 2) {
      // Ensure $tabs has the expected structure
      form.children().each((i, e) => {
        $tabs[2].append(e);
      });
    }

    form.append($tabs);
    const submitButton = $(html).find("button[type='submit']").first();
    form.append(submitButton);

    $(html).on("click", ".item", (e) => {
      $(html).find(".item").removeClass("active");
      $(e.currentTarget).addClass("active");
      $(html).find(".tab").removeClass("active");
      const tabs = $(html).find(".sheet-tabs").first();
      $(html).find(`[data-tab="${e.currentTarget.dataset.tab}"]`).addClass("active");
      app.setPosition({
        height: "auto",
        width: tabs.children().length * tabSize,
      });
    });
  },
};
