# Changelog

Notable changes to this module are recorded here. Entries are curated by maintainers, following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [14.0.1] - 2026-12-19

### Fixed

- Package only runtime files from `src/` and compiled packs. Keep the wiki, tests and repository documents out of the module ZIP.

## [14.0.0] - 2026-12-18

### Added

- Scene control button, `Ctrl+Shift+B` keybinding and the `setSceneTokensBorderFaction` and `toggleSceneTokensBorderFaction` API methods to toggle the faction border of every token of the active scene.
- The client API reads and writes every module setting with `getSettings`, `getSetting`, `setSetting` and `setSettings`, validating the setting key, type, range, choices and hexadecimal colors before writing.
- The client API reads and writes the custom border of a token with `getTokenCustomBorder` and `setTokenCustomBorder`, exposes the effective border state through `getTokenBorderStyle`, and reports the hidden token opacity through `hiddenTokenAlpha`.

### Changed

- Manifest compatibility raised to Foundry Virtual Tabletop 14 (minimum, verified and maximum).
- Remote calls rely only on Foundry 14 native queries: the socketlib-style compatibility adapter, its tests and its migration guide were removed.
- The token HUD button uses the ApplicationV2 action system and the custom border dialog uses `DialogV2`.
- The faction border follows the shape of the token, and the hexagon border no longer changes the token shape.
- The faction border of a token hidden from the players is drawn at half opacity for the game master.
- A changed world setting redraws the token borders through the Foundry 14 setting `onChange` callback instead of the retired `updateSetting` hook.
- The Factions tab of the token configuration is injected into the ApplicationV2 token configuration form and uses the application tab action instead of the retired injection helper.
- The token configuration tab and the custom border dialog share the effective border values of the token through `getCustomBorderFormValues`, so a token without a custom override shows the colors and opacities its border is drawn with.
- The custom border fields of the token configuration stay disabled until the custom border is enabled, and the colors and opacities are rendered with the Foundry 14 `color-picker` and `range-picker` elements.
- Every label of the token configuration tab and of the custom border dialog is linked to its field, and the token HUD button exposes its state with `aria-pressed` and the solid Font Awesome icon.
- The settings color pickers are added once per color setting, carry the accessible label of the row and stay in sync with the text input.

### Fixed

- Faction borders follow the token visibility of the current user, so tokens hidden by fog of war, line of sight or the hidden state no longer show a border to players.
- The border container is synchronized again when a token refreshes its state, and the settings color pickers are appended to the ApplicationV2 render element instead of failing on the raw element.
- Tokens placed at the canvas origin keep their border, and a frame or fill opacity of zero is honored.
- The hexagon border applies the configured border offset.
- The module reads the Token class from `foundry.canvas.placeables` instead of the deprecated global.
- The token configuration tab no longer renders duplicate empty inputs inside the color and range pickers, and the custom border dialog no longer nests a form inside the form of `DialogV2`.

## [13.0.0] - 2026-12-17

### Changed

- Replaced the TypeScript and Svelte runtime sources with plain JavaScript modules that keep the faction border behavior: disposition and actor folder colors, flat and beveled frames, fill texture, opacity, border width and offset.
- Adopted the shared module layout: lifecycle hooks under `src/scripts/hooks/`, a `ModuleApi` with readiness and faction helpers, the native Foundry socket service, and a settings menu that restores the registered defaults.
- Settings, token configuration and HUD labels are read from the namespaced `lang/en.json` catalog.
- libWrapper is no longer required: wrapper registrations use the bundled fallback when the module is missing.

### Removed

- TypeScript tooling, Svelte dependencies and the legacy Vite build configuration.

## Older releases

### 13.0.0 (previous release)

- Update manifest for v13 only compatibility
- PR from https://github.com/p4535992/foundryvtt-token-factions/pull/37

### 12.0.3

- Fix https://github.com/p4535992/foundryvtt-token-factions/pull/36 ty to @DaniilTurceac

### 12.0.2

- Fix https://github.com/p4535992/foundryvtt-token-factions/pull/35 ty to @DaniilTurceac

### 12.0.0-1 BETA (Breaking Changes)

- Big rewrite https://github.com/p4535992/foundryvtt-token-factions/pull/34/files# ty to @DaniilTurceac

### 0.5.2

- Update manifest for v12

### 0.5.1

- Bug fix: https://github.com/p4535992/foundryvtt-token-factions/issues/30 ty to @strongpauly
- Apply PR: https://github.com/p4535992/foundryvtt-token-factions/pull/31 ty to @strongpauly

### 0.5.0

- Rewrite some code

### 0.4.9

- Try to fix: with suggestion from Freeze023

### 0.4.8

- Bug fix: https://github.com/p4535992/foundryvtt-token-factions/issues/25

### 0.4-1-2-3-4-5-6-7

- Release for v11

### 0.3.11

- Some update

### 0.3.10

- Bug fix: https://github.com/p4535992/foundryvtt-token-factions/issues/23

### 0.3.9

- Update for pf2e

### 0.3.8

- Fixed https://github.com/p4535992/foundryvtt-token-factions/issues/22

### 0.3.7

- Fixed at 90% https://github.com/p4535992/foundryvtt-token-factions/issues/22

### 0.3.5-6

- Little bug fix

### 0.3.4

- Some bug fix and delete token behaviour

### 0.3.3

- Bug fix: [[BUG] Scale Border Feature doesn't work](https://github.com/p4535992/foundryvtt-token-factions/issues/20)
- Bug fix: [[BUG] The module doesnt work on Foundry V10](https://github.com/p4535992/foundryvtt-token-factions/issues/18)

### 0.3.0-1-2

- BETA Upgrade for fvtt10

### 0.2.24

- Bug fix wrong async function on API method

### 0.2.23

- Update API for better integration with other modules

### 0.2.22

- NEW FEATURE: Add custom color picker for every single token

### 0.2.21

- Bug fix [Toggle Border for Multiple Tokens at Once](https://github.com/p4535992/token-factions/issues/14)
- Add some API functions for enable and disable border

### 0.2.20

- Little bug fix on hud feature position

### 0.2.19

- Bug fix: [[BUG] "Circular Borders" doesn't scale with "Scale Borders"](https://github.com/p4535992/foundryvtt-token-factions/issues/13)

### 0.2.18

- Some bug fix and some new module setting

### 0.2.17

- Some bug fix courtesy of @dev7355608

### 0.2.16

- Some update

### 0.2.15

- Update changelog and conflicts

### 0.2.14

- Add [CHANGELOGS & CONFLICTS](https://github.com/theripper93/libChangelogs) hooks for better management of the conflicts

### 0.2.13

- Clean up some code

### 0.2.12

- Added grid scale border setting (always from border control module)
- Changed all scope settings from client to world so only the gm can modify these

### 0.2.11

- Try to fix [Throw error & crash module: scaleBorder not registered setting](https://github.com/p4535992/token-factions/issues/1)

### 0.2.10

- Added permanent and scale border settings

### 0.2.9

- Working version

### 0.2.8

- Beta version

### 0.2.7

- Try to resolve many bug fixes
- Compatibility with Perfect vision

### 0.2.6

- Some minor update

### 0.2.5

- Beta version for anyone who wants to take on this project

### 0.2.4

- Integration with BorderFrame project by Kandashi

### 0.2.3

- Small bug fix

### 0.2.2

- Preparation to foundryvtt 0.8.0
- Converted to typescript project
- Integration with libwrapper
- Some minor issue fixed
- Update documentation
- Integration of bug fixes from [erithtotl](https://github.com/Voldemalort/token-factions/pulls/erithtotl)

### 0.2.1

- Fix opacity with textured frame
