# Tokens Faction

![Latest Release Download Count](https://img.shields.io/github/downloads/p4535992/foundryvtt-token-factions/latest/module.zip?color=2b82fc&label=DOWNLOADS&style=for-the-badge)

[![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Ftoken-factions&colorB=006400&style=for-the-badge)](https://forge-vtt.com/bazaar#package=token-factions)

![Foundry Core Compatible Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-token-factions%2Fmaster%2Fsrc%2Fmodule.json&label=Foundry%20Version&query=$.compatibility.verified&colorB=orange&style=for-the-badge)

![Latest Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-token-factions%2Fmaster%2Fsrc%2Fmodule.json&label=Latest%20Release&prefix=v&query=$.version&colorB=red&style=for-the-badge)

[![Foundry Hub Endorsements](https://img.shields.io/endpoint?logoColor=white&url=https%3A%2F%2Fwww.foundryvtt-hub.com%2Fwp-json%2Fhubapi%2Fv1%2Fpackage%2Ftoken-factions%2Fshield%2Fendorsements&style=for-the-badge)](https://www.foundryvtt-hub.com/package/token-factions/)

![GitHub all releases](https://img.shields.io/github/downloads/p4535992/foundryvtt-token-factions/total?style=for-the-badge)

[![Translation status](https://weblate.foundryvtt-hub.com/widgets/token-factions/-/287x66-black.png)](https://weblate.foundryvtt-hub.com/engage/token-factions/)

### If you want to buy me a coffee [![alt-text](https://img.shields.io/badge/-Patreon-%23ff424d?style=for-the-badge)](https://www.patreon.com/p4535992)

This module will allow you to assign tokens to factions by using the token's disposition colors, the token actor's folder color, or defining your own custom replacement colors for token dispositions.

![alt text](./wiki/module-on.png?raw=true)

Artwork and assets kindly provided by and used with permission of Caeora. [www.caeora.com](http://www.caeora.com)

**This is a keeping up to date of the idea of [Voldemalort](https://github.com/Voldemalort) and is project [Token Factions (original)](https://github.com/Voldemalort/token-factions) wishing him all the best possible**

## NOTE: This module is under maintenance, I have no plans to update or add features. However, I will try to fix any bugs as possible. Any contribution is welcome.

## Installation

It's always easiest to install modules from the in game add-on browser.

To install this module manually:

1.  Inside the Foundry "Configuration and Setup" screen, click "Add-on Modules"
2.  Click "Install Module"
3.  In the "Manifest URL" field, paste the following url:
    `https://raw.githubusercontent.com/p4535992/foundryvtt-token-factions/master/src/module.json`
4.  Click 'Install' and wait for installation to complete
5.  Don't forget to enable the module in game using the "Manage Module" button

### libWrapper

This module does not require [libWrapper](https://github.com/ruipin/fvtt-lib-wrapper). When that module is installed, wrapper registrations use it; otherwise the bundled fallback supports the basic wrappers.

## Configuration

![alt text](./wiki/default-settings.png?raw=true)

### Generate Token Faction Color From

- A Token's Disposition
- An Actor's Folder Color
- A Custom Color Set For Token Disposition

#### Default: A Token's Disposition

This option uses the default Token Disposition color to render the token base and frame. Token Disposition can be seen on a token's Character tab. Tokens with actors controlled by players are colored in a fourth, distinct color.

![alt text](./wiki/token-disposition.png?raw=true)

#### An Actor's Folder Color

This option uses the color of the folder a token's actor belongs in. A color of **#000000**, or the default color of a new actor folder, is treated as if there is no folder that will prevent a base and frame from being rendered for contained actor tokens.

![alt text](./wiki/actor-folder-color.png?raw=true)

#### [ON DEVELOPING] A Custom Color Set For Token Disposition

This option reveals additional configuration options allowing you to customize colors associated with each token disposition.

![alt text](./wiki/custom-settings.png?raw=true)

### Choose shape of your faction

Token frames (rings, square, hex) are layered above token graphics.

![img1](./wiki/border_faction_feature.png)

![img2](./wiki/border_faction_feature_round.png)

![img3](./wiki/border_faction_feature_fill_square.png)

![img4](./wiki/border_faction_feature_fill_round.png)

![alt text](./wiki/draw-token-frame.png?raw=true)

You can override this setting on a per-token basis on a token's Image tab if you use a mix of round and irregular tokens.

![alt text](./wiki/token-frame-override.png?raw=true)

### Frame Render Style

#### [FOR NOW IS THE ONLY AVAIABLE OPTION] Default: Flat

This option renders the frame in a flat color.

![alt text](./wiki/flat-frame-style.png?raw=true)

#### [ON DEVELOPING] Beveled

This option renders the frame in a beveled style typically seen surrounding round tokens.

![alt text](./wiki/beveled-frame-style.png?raw=true)

### Frame/Border Width (Percent of Grid Unit)

This allows you to change the thickness of the rendered frame. The percentage is based on the width of a single grid unit, not the token width, so larger and smaller tokens will have a consistent frame size.

![alt text](./wiki/token-sizes.png?raw=true)

### Base Opacity

Setting this value to anything lower than 1 will allow the map background to be seen through the base. Setting this value to 0 will disable drawing the base entirely.

### Frame Opacity

Setting this value to anything lower than 1 will allow the map background or token to be seen through the frame. Setting this value to 0 will disable drawing the frame entirely.

### Hidden Tokens

A token hidden from the players shows no faction border to them. The game master still sees the border, drawn at half opacity like the hidden token itself.

### Enable/Disable the faction on the single token on the canvas

- Left click: You can enable/disable the faction style for single token with a new hud button
- Right click: Open a dialog for customize the border color

![img7](./wiki/custom-picker-color-token.gif)

### Factions tab of the token configuration

The token configuration window of Foundry 14 gains a **Factions** tab that stores the same per-token flags:

- **Enable faction border** toggles the border of the token, like the HUD button.
- **Custom border** replaces the disposition colors of the token. The inner color, outer color, frame opacity and base opacity stay disabled until it is enabled.
- The colors and opacities shown are the effective values of the token: a token without a custom override shows the colors its border is drawn with, and the values are stored when the token configuration is saved.

The custom border dialog of the token HUD edits the same values, so both surfaces always start from the same state.

# API

The module exposes a client API at `game.modules.get("token-factions").api` once Foundry's `init` hook has run. Readiness, settings and remote-call helpers are documented in the [API reference](./wiki/api/api.md).

## async game.modules.get('token-factions').api.setEnableTokenBorderFaction(tokenIdOrName, enabled) ⇒ <code>Promise&lt;void&gt;</code>

Enable or disable the faction border of a single token on the canvas.

| Param         | Type                 | Description                         |
| ------------- | -------------------- | ----------------------------------- |
| tokenIdOrName | <code>string</code>  | The token id or name (if found)     |
| enabled       | <code>boolean</code> | Whether the faction border is drawn |

## async game.modules.get('token-factions').api.setEnableTokensBorderFaction(tokenIdsOrNames, enabled) ⇒ <code>Promise&lt;void&gt;</code>

Enable or disable the faction border of several tokens on the canvas. Individual failures are reported as warnings.

| Param           | Type                  | Description                                |
| --------------- | --------------------- | ------------------------------------------ |
| tokenIdsOrNames | <code>string[]</code> | The array of token ids or names (if found) |
| enabled         | <code>boolean</code>  | Whether the faction border is drawn        |

## async game.modules.get('token-factions').api.isTokenBorderEnabled(tokenIdOrName) ⇒ <code>Promise&lt;boolean&gt;</code>

Read whether the faction border is enabled for a token, falling back to the module default when the token has no flag.

| Param         | Type                | Description                     |
| ------------- | ------------------- | ------------------------------- |
| tokenIdOrName | <code>string</code> | The token id or name (if found) |

## async game.modules.get('token-factions').api.getTokenBorderFactionColor(tokenIdOrName) ⇒ <code>Promise&lt;FactionBorderGraphics | undefined&gt;</code>

Read the inner (`INT`) and outer (`EX`) border colors of a token, preferring the token custom colors over the module settings.

| Param         | Type                | Description                     |
| ------------- | ------------------- | ------------------------------- |
| tokenIdOrName | <code>string</code> | The token id or name (if found) |

## async game.modules.get('token-factions').api.updateAllTokens() ⇒ <code>Promise&lt;void&gt;</code>

Redraw the faction border of every token on the canvas.

## async game.modules.get('token-factions').api.setSceneTokensBorderFaction(enabled) ⇒ <code>Promise&lt;number&gt;</code>

Store the `enableBorder` flag on every token of the active scene and resolve with the number of updated tokens.

| Param   | Type                 | Description                                |
| ------- | -------------------- | ------------------------------------------ |
| enabled | <code>boolean</code> | Whether the scene tokens draw their border |

## async game.modules.get('token-factions').api.toggleSceneTokensBorderFaction() ⇒ <code>Promise&lt;boolean&gt;</code>

Disable the scene borders when at least one token of the scene draws its border and enable them otherwise. Resolve with the applied state. The token scene control button and the `Ctrl+Shift+B` keybinding reserved to game masters run the same action.

## game.modules.get('token-factions').api.getSettings() ⇒ <code>Record&lt;string, any&gt;</code>

Read every persisted setting of this client, keyed by the persisted setting key.

## game.modules.get('token-factions').api.getSetting(key) ⇒ <code>any</code>

Read one persisted setting. An empty key throws a `TypeError`; an unregistered key throws an `Error`.

| Param | Type                | Description               |
| ----- | ------------------- | ------------------------- |
| key   | <code>string</code> | The persisted setting key |

## async game.modules.get('token-factions').api.setSetting(key, value) ⇒ <code>Promise&lt;void&gt;</code>

Validate and write one persisted setting. The value is checked against the registered type, range, choices and hexadecimal color format; a wrong type throws a `TypeError` and an invalid range, choice or color throws a `RangeError`. The token borders are redrawn by the setting `onChange` callback.

| Param | Type                | Description                                               |
| ----- | ------------------- | --------------------------------------------------------- |
| key   | <code>string</code> | The persisted setting key                                 |
| value | <code>any</code>    | The value accepted by the setting type, range and choices |

## async game.modules.get('token-factions').api.setSettings(changes) ⇒ <code>Promise&lt;void&gt;</code>

Validate every entry before the first write, then write the given settings. An invalid entry leaves the stored settings unchanged.

| Param   | Type                                   | Description                           |
| ------- | -------------------------------------- | ------------------------------------- |
| changes | <code>Record&lt;string, any&gt;</code> | Values keyed by persisted setting key |

## async game.modules.get('token-factions').api.getTokenCustomBorder(tokenIdOrName) ⇒ <code>Promise&lt;TokenCustomBorder | undefined&gt;</code>

Read the custom border values stored on a token. A value the token does not override is `null`.

| Param         | Type                | Description                     |
| ------------- | ------------------- | ------------------------------- |
| tokenIdOrName | <code>string</code> | The token id or name (if found) |

## async game.modules.get('token-factions').api.setTokenCustomBorder(tokenIdOrName, options) ⇒ <code>Promise&lt;void&gt;</code>

Write the custom border values of a token. A `null` value removes the stored override.

| Param         | Type                | Description                                                              |
| ------------- | ------------------- | ------------------------------------------------------------------------ |
| tokenIdOrName | <code>string</code> | The token id or name (if found)                                          |
| options       | <code>object</code> | `customBorder`, `colorInt`, `colorExt`, `frameOpacity` and `baseOpacity` |

## async game.modules.get('token-factions').api.getTokenBorderStyle(tokenIdOrName) ⇒ <code>Promise&lt;TokenBorderStyle | undefined&gt;</code>

Read the effective border state of a token: `enabled`, `hidden`, `alpha`, `frameOpacity`, `baseOpacity`, `customBorder` and `colors`. The `alpha` is `0.5` for a token hidden from the players and `1` otherwise.

| Param         | Type                | Description                     |
| ------------- | ------------------- | ------------------------------- |
| tokenIdOrName | <code>string</code> | The token id or name (if found) |

## game.modules.get('token-factions').api.hiddenTokenAlpha ⇒ <code>number</code>

Read-only opacity applied to the border of a token hidden from the players.

# Build

## Install all packages

```bash
npm install
```

## npm scripts

| Script                    | Purpose                                                                            |
| ------------------------- | ---------------------------------------------------------------------------------- |
| `npm run dev`             | Build the module in development mode into `dist/`                                  |
| `npm run watch`           | Rebuild in development mode whenever a source file changes                         |
| `npm run hot`             | Serve the module with Vite hot reloading against a local Foundry installation      |
| `npm run build`           | Build the production bundle into `dist/`                                           |
| `npm run stage`           | Build a release stage directory                                                    |
| `npm run clean`           | Remove generated output                                                            |
| `npm run lint`            | Run ESLint over the project and validate the JSON sources                          |
| `npm run lint:fix`        | Run ESLint with the fix argument                                                   |
| `npm run format`          | Apply the Prettier configuration [here](./.prettierrc.json)                        |
| `npm run format:check`    | Verify formatting without writing files                                            |
| `npm run types`           | Generate the JSDoc type declarations used by editors                               |
| `npm run types:check`     | Type-check the JavaScript sources and the validation project                       |
| `npm run docs`            | Generate the API documentation                                                     |
| `npm run docs:check`      | Generate the API documentation with warnings treated as errors                     |
| `npm test`                | Run the Node test suite                                                            |
| `npm run check`           | Run lint, format, types, docs, tests, build and the distribution check in sequence |
| `npm run verify:package`  | Verify the packaged release against the manifest and changelog                     |
| `npm run release:prepare` | Build the release artifacts                                                        |
| `npm run link`            | Link the built module into a local Foundry installation                            |
| `npm run foundry`         | Run the Foundry helper commands                                                    |
| `npm run pack`            | Compile declared compendium packs                                                  |
| `npm run unpack`          | Extract declared compendium packs                                                  |
| `npm run rename-module`   | Rename the module identity in the manifest, package metadata and constants         |
| `npm run upstream:check`  | Compare the project with the template repository                                   |

See the [development guide](./wiki/development.md) for the full toolchain, the [configuration guide](./wiki/configuration.md) for the project conventions, and the [verification guide](./wiki/verification.md) for the checks.

## [Changelog](./CHANGELOG.md)

## Issues

Any issues, bugs, or feature requests are always welcome to be reported directly to the [Issue Tracker](https://github.com/p4535992/foundryvtt-token-factions/issues), or using the [Bug Reporter Module](https://foundryvtt.com/packages/bug-reporter/).

## License

- **[injectConfig](https://github.com/theripper93/injectConfig)**: [MIT](https://github.com/theripper93/injectConfig/blob/main/LICENSE)
- **[Border-Control](https://github.com/kandashi/Border-Control)**: [MIT](https://github.com/kandashi/Border-Control/blob/master/LICENSE)

This package is under an [MIT license](LICENSE) and the [Foundry Virtual Tabletop Limited License Agreement for module development](https://foundryvtt.com/article/license/).

## Credit

Thanks to anyone who helps me with this code! I appreciate the user community's feedback on this project!

- [Token Factions (original)](https://github.com/Voldemalort/token-factions) ty to [Voldemalort](https://github.com/Voldemalort)
- [Token Factions (fork)](https://github.com/erithtotl/token-factions) ty to [erithtotl](https://github.com/erithtotl)
- [Border-Control](https://github.com/kandashi/Border-Control) ty to [kandashi](https://github.com/kandashi)
- Ty to [theripper93](https://github.com/theripper93) for the module [injectConfig](https://github.com/theripper93/injectConfig)
