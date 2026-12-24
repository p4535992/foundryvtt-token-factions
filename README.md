# Token Factions

> [!NOTE]
> Please [report any issues or feature requests here](https://github.com/p4535992/foundryvtt-token-factions/issues)!

[![Latest release](https://img.shields.io/github/v/release/p4535992/foundryvtt-token-factions?style=for-the-badge)](https://github.com/p4535992/foundryvtt-token-factions/releases/latest)
[![Foundry VTT](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-token-factions%2Fmain%2Fsrc%2Fmodule.json&query=%24.compatibility.verified&label=Foundry%20VTT&color=orange&style=for-the-badge)](https://foundryvtt.com/)
[![Latest release downloads](https://img.shields.io/github/downloads/p4535992/foundryvtt-token-factions/latest/module.zip?label=Downloads%20%28latest%29&color=2b82fc&style=for-the-badge)](https://github.com/p4535992/foundryvtt-token-factions/releases/latest)
[![Total downloads](https://img.shields.io/github/downloads/p4535992/foundryvtt-token-factions/total?label=Downloads%20%28total%29&style=for-the-badge)](https://github.com/p4535992/foundryvtt-token-factions/releases)
[![GitHub issues](https://img.shields.io/github/issues-raw/p4535992/foundryvtt-token-factions?style=for-the-badge)](https://github.com/p4535992/foundryvtt-token-factions/issues)
[![Forge installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Ftoken-factions&color=006400&style=for-the-badge)](https://forge-vtt.com/bazaar#package=token-factions)
[![Foundry Hub endorsements](https://img.shields.io/endpoint?logoColor=white&url=https%3A%2F%2Fwww.foundryvtt-hub.com%2Fwp-json%2Fhubapi%2Fv1%2Fpackage%2Ftoken-factions%2Fshield%2Fendorsements&style=for-the-badge)](https://www.foundryvtt-hub.com/package/token-factions/)

[![JavaScript](https://img.shields.io/badge/source-JavaScript-f7df1e)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vite](https://img.shields.io/badge/build-Vite-646cff)](https://vite.dev/guide/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**Support development:** [![Patreon](https://img.shields.io/badge/Patreon-Support-ff424d)](https://www.patreon.com/p4535992)

<!-- Keep this README focused on using the module. See wiki/development.md#readme-guidelines. -->

Token Factions is a module for Foundry Virtual Tabletop that adds colored faction frames and optional filled bases to tokens on the canvas. Identify allies, enemies, neutral creatures and party members at a glance, or use actor folder colors to represent your own factions. Customize the palette for the world and override individual tokens without changing their actual disposition.

This is a maintained continuation of [Token Factions](https://github.com/Voldemalort/token-factions), targeting Foundry VTT 14.

![Scene illustrating colored token faction frames](wiki/module-on.png)

_Illustrative screenshot from an earlier version. Artwork and assets kindly provided by and used with permission of [Caeora](https://www.caeora.com/)._

[Documentation](wiki/README.md) · [API](wiki/api/api.md) · [Changelog](CHANGELOG.md)

## Features

- **Faction colors:** use token disposition or actor folder colors, with customizable inner and outer colors.
- **Flexible frames:** flat or textured beveled style, with optional base fill and configurable opacity. Flat frames follow the token geometry or use a forced circular outline.
- **Border sizing:** change the width, offset, grid-relative scaling and token texture scaling. Optionally double the width for selected tokens.
- **Per-token configuration:** enable or disable the faction frame and override its colors and opacities from the token's Factions tab.
- **GM controls:** toggle selected tokens from the token HUD, edit their custom colors or toggle all tokens in the current scene with a scene control or keyboard shortcut.
- **Visibility:** a hidden token visible to the GM uses half-opacity faction graphics; a token not visible to the current user has no visible faction frame.
- **Automation:** a public API for settings, individual tokens and scene-wide operations.

## Installation

Install the module through the Foundry add-on browser when available, or use the following manifest URL:

```text
https://github.com/p4535992/foundryvtt-token-factions/releases/latest/download/module.json
```

1. In Foundry's **Setup** screen, open **Add-on Modules** and select **Install Module**.
2. Paste the manifest URL into **Manifest URL** and click **Install**.
3. Launch your world and enable **Token Factions** under **Manage Modules**.

For a specific version, use the `module.json` asset from its [release page](https://github.com/p4535992/foundryvtt-token-factions/releases).

## Usage

### Choose faction colors

Open **Configure Settings → Token Factions**. The **Generate Faction Color From** setting offers two choices:

| Color source            | Behavior                                                                                                                                                                                                 |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A Token's Disposition   | Uses the configured palette for controlled, friendly, neutral, hostile and party tokens. On player clients, owned tokens use the controlled color; other actors with a player owner use the party color. |
| An Actor's Folder Color | Uses the actor folder's color as the inner color and the configured actor folder external color as the outer color. A token without a usable folder color may have no faction frame.                     |

The disposition colors themselves are editable in the module settings; there is no separate custom-disposition source to enable. To give a single token different colors, use its **Factions** tab or the HUD dialog.

### Configure the appearance

Choose **Flat** for a solid-color frame or **Beveled** for a textured, elliptical ring. The flat renderer follows the token shape (including circular, square and hexagonal tokens), unless **Circular Borders** is enabled. The beveled renderer uses its own ring geometry.

| Flat frame                                       | Beveled frame                                          |
| ------------------------------------------------ | ------------------------------------------------------ |
| ![Flat frame example](wiki/flat-frame-style.png) | ![Beveled frame example](wiki/beveled-frame-style.png) |

_Illustrative screenshots from earlier versions._

Use **Fill the texture** to show the colored base, **Base Opacity** to adjust the fill and **Frame Opacity** to adjust the faction graphics. For a border without a fill, turn off **Fill the texture**. Use **Border Width**, **Border Offset**, **Grid Scaling** and **Scale Borders** to fit the frame to your tokens.

### Customize a single token

Open the token configuration window and select the **Factions** tab.

- **Enable faction border:** override the world's default for that token.
- **Custom border:** enable token-specific styling.
- **Inner color / Outer color:** choose the two custom colors.
- **Frame opacity / Base opacity:** set token-specific values from 0 to 1.

The custom color and opacity fields are editable when **Custom border** is enabled. The tab and the HUD dialog use the same token flags; the forms show the current effective values when no override has been stored.

### Use the token HUD

The GM can select one or more tokens and open the token HUD. If **Token Faction HUD element** is enabled:

- **Left-click** the faction button to enable or disable the faction border of all selected tokens, using the HUD token's current state to determine the new state.
- **Right-click** to open the custom border dialog and apply the chosen colors and opacities to the selected tokens.

The HUD button's position can be configured in the module settings.

### Toggle faction borders for the entire scene

The GM can use **Toggle faction borders of this scene** in the token scene controls, or press **Ctrl+Shift+B** (the default, rebindable shortcut).

If at least one token has its faction border enabled, the action disables the faction border flags for every token on the active scene. Otherwise, it enables them all. The action changes token-specific flags; it does not change the world's default setting.

## Module settings

All appearance, palette and HUD settings below are **world-scoped**. Only debugging is client-scoped. The defaults are those registered by the module, not necessarily those already saved in an existing world.

| Setting                       | Default           | Description                                                                        |
| ----------------------------- | ----------------- | ---------------------------------------------------------------------------------- |
| Enable Faction for all tokens | On                | Enable faction borders by default, unless overridden on a token.                   |
| Generate Faction Color From   | Token disposition | Use disposition or actor folder colors.                                            |
| Fill the texture              | On                | Draw the colored base.                                                             |
| Base Opacity                  | 0.5               | Fill opacity, from 0 to 1.                                                         |
| Frame Render Style            | Flat              | Flat or Beveled.                                                                   |
| Frame Opacity                 | 1                 | Faction frame opacity, from 0 to 1.                                                |
| Remove Borders                | None              | None, Non Owned or All; filters the faction borders rendered for the current user. |
| Selected Token Borders        | Off               | Double the faction border width of controlled tokens.                              |
| Border Width                  | 4 px              | Set the frame thickness.                                                           |
| Grid Scaling                  | Off               | Scale the width relative to a 100 px grid.                                         |
| Border Offset                 | 0                 | Adjust the frame offset.                                                           |
| Circular Borders              | Off               | Force a circular outline in the flat renderer.                                     |
| Scale Borders                 | Off               | Follow the token texture scale.                                                    |
| Token Faction HUD element     | On                | Show the faction button in the GM's token HUD.                                     |
| HUD Column                    | Right             | Left or right.                                                                     |
| HUD Top/Bottom                | Bottom            | Top or bottom of the chosen column.                                                |
| Color: Actor Folder External  | `#000000`         | Outer color when using actor folder colors.                                        |
| Enable debugging              | Off               | Write additional module messages to the current client's browser console.          |

The inner and outer colors of each disposition can also be edited:

| Color      | Default inner color | Default external color |
| ---------- | ------------------- | ---------------------- |
| Controlled | `#FF9829`           | `#000000`              |
| Hostile    | `#E72124`           | `#000000`              |
| Friendly   | `#43DFDF`           | `#000000`              |
| Neutral    | `#F1D836`           | `#000000`              |
| Party      | `#33BC4E`           | `#000000`              |

The GM can restore the module's visible settings through **Reset settings to default**. The reset operates on settings, not the individual token flags.

## API

The public API is available at `game.modules.get("token-factions").api`.

All information about the API, readiness, settings, token and scene operations, and native Foundry query service can be found in the [API reference](wiki/api/api.md).

## Compatibility

| Component      | Support                                                                                                                                                                                 |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Foundry VTT    | Version 14 only, according to the current manifest.                                                                                                                                     |
| Game systems   | No required game system. Runtime checks are documented for D&D5e 6.1.2 on Foundry 14.371.                                                                                               |
| Token geometry | Square, circular and hexagonal token shapes with the flat renderer.                                                                                                                     |
| libWrapper     | Not required. No module wrappers are currently registered; the repository retains a basic fallback adapter for potential integrations.                                                  |
| socketlib      | Not required. The module uses Foundry's native query service.                                                                                                                           |
| Border Control | Both modules can run in the same world, but their graphics may overlap. Border Control's border is drawn above the faction frame where they overlap in the documented integration test. |

See the [verification record](wiki/verification.md) for the scenarios tested on Foundry 14.371. Other versions of Foundry or combinations of third-party rendering modules are not claimed as verified.

## Issues

Report bugs or request features through the [Issue Tracker](https://github.com/p4535992/foundryvtt-token-factions/issues). Please include the Foundry version, game system and version, module version, reproduction steps, and relevant screenshots or browser console errors. Enable the module's debug setting when additional logs are needed.

## License

This package is distributed under the [MIT License](LICENSE) and is subject to the [Foundry Virtual Tabletop End User License Agreement](https://foundryvtt.com/article/license/), including the Limited License for Package Development.

Third-party attribution and applicable license terms are recorded in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). In particular:

- The bundled libWrapper compatibility shim is distributed under the [MIT License](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/shim/LICENSE), copyright © 2021 Rui Pinheiro.
- The separately installed, optional [libWrapper](https://github.com/ruipin/fvtt-lib-wrapper) module uses the [GNU LGPLv3](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/LICENSE).
- [Border-Control](https://github.com/kandashi/Border-Control) and [injectConfig](https://github.com/theripper93/injectConfig) are credited upstream projects with [MIT](https://github.com/kandashi/Border-Control/blob/master/LICENSE) and [MIT](https://github.com/theripper93/injectConfig/blob/main/LICENSE) licenses, respectively.

Preserve the applicable copyright and license notices when redistributing the software. The module's MIT license does not grant rights to third-party artwork.

## Credits

- **Valmar** and **Voldemalort** — original authors; [Token Factions](https://github.com/Voldemalort/token-factions).
- **erithtotl** — [Token Factions fork](https://github.com/erithtotl/token-factions).
- **kandashi** — [Border-Control](https://github.com/kandashi/Border-Control).
- **theripper93** — [injectConfig](https://github.com/theripper93/injectConfig).
- **Caeora** — artwork and assets used in the illustrative screenshots, with permission.
- **p4535992** — maintenance and the Foundry VTT 14 port.

Thanks to everyone who contributes feedback, bug reports and improvements.
