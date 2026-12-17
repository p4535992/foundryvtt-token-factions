# Development

Vite builds the JavaScript runtime into the ES module that Foundry loads. Node.js runs the development tools.

## README guidelines

Write the [project README](../README.md) for GMs and players. Explain what the module does, which Foundry versions and dependencies it needs, how to install and enable it, and how to use its features. Keep support links, credits and license notices.

When adapting this template, replace the sample description, badges, examples, manifest URL and support links with the new module’s own information. Remove template onboarding links once they no longer apply.

When creating or editing a module, maintainers and AI assistants must keep these topics in `wiki/development.md`. Do not copy them into the root README, even when merging template updates.

- Source trees, internal architecture, file naming and asset locations
- Local setup, build commands, formatting, tests and verification
- Changelog conventions, versioning, release workflows and distribution layouts

Keep the actual release history in [CHANGELOG.md](../CHANGELOG.md). Link to more detailed guides from this page when needed. Before publishing, preview the README and check that its instructions are useful to someone installing or using the module.

## Create your module

Create a repository from the template and clone it outside Foundry’s data directory. Use a licensed Foundry installation with a separate test world. The template tools require Node.js 24.14.1 or later on the 24.x line. For the Foundry 14.371 Node distribution, use 24.22.3 or later on that line.

1. Install the locked dependencies as described in [Local setup](#local-setup).
2. [Rename the template copy](#rename-a-template-copy) before building. Review the author, compatibility and repository metadata in the manifest and package. If you edit them manually, regenerate the lockfile.
3. Adapt the README using the [README guidelines](#readme-guidelines). The rename tool leaves documentation untouched.
4. Configure the [Foundry launcher](configuration.md), build and link the module, then enable it in your test world.

To open the settings window in the browser console, substitute your module ID in this example.

```js
await game.modules.get("example-module").api.openSettings();
```

## Local setup

Use the Node 24 version selected by `.nvmrc`. From the repository root, install the locked dependencies.

```sh
nvm use
npm ci
```

In a local clone, `npm ci` enables the pre-commit hook that formats staged files with Prettier. Copy `foundryconfig.example.json` to `foundryconfig.json` and set your local paths.

Set `dataPath` to the **Data directory**, such as `/home/example/FoundryVTT/Data`, rather than the parent directory. The link command uses `Data/modules`; the launcher passes the parent to Foundry's `--dataPath` argument.

```json
{
    "dataPath": "/home/example/FoundryVTT/Data",
    "foundryUrl": "http://127.0.0.1:30000",
    "vitePort": 30001,
    "defaultVersion": "14",
    "versions": {
        "14": {
            "entry": "/home/example/foundryvtt-14/main.js",
            "args": []
        }
    }
}
```

`entry` must identify the actual Node entry point in your installation. The launcher uses the current Node executable by default. Add `executable` to select a different Node installation, or specify a desktop executable and omit `entry` to launch the desktop application. A version profile can provide its own `dataPath` to keep test worlds separate. The launcher passes arguments directly to the child process without a shell.

`foundryUrl` is the URL of the running Foundry server. It is used by the Vite proxy. `vitePort` is the local proxy port. These settings do not change Foundry's own listening port; configure Foundry or pass an appropriate argument in the version profile.

```sh
npm run dev
npm run link
npm run foundry -- --version 14
```

The first command builds the module. The second links `dist/<module-id>` into `Data/modules/<module-id>`. The third starts your configured Foundry installation. Enable the module in a development world.

On Windows, the link command creates a directory junction. Running it again with the same target is harmless. It refuses to replace a real directory or silently repoint an existing link.

## Rename a template copy

Preview the changes with `--dry-run` before applying them.

```sh
npm run rename-module -- --id my-module --title "My Module" --version 14.0.0 --description "My Foundry module." --repository example/my-module --dry-run
npm run rename-module -- --id my-module --title "My Module" --version 14.0.0 --description "My Foundry module." --repository example/my-module
```

The module id must match the package name and `MODULE_ID`. The title must match `MODULE_TITLE`. The module id must begin with a lowercase letter and use lowercase letters, numbers, and hyphens. `--repository` accepts `owner/repository` or a GitHub HTTPS URL. If omitted, existing repository URLs are retained.

The command targets exactly `src/module.json`, `package.json`, and `src/scripts/constants.js`, plus generated name/version/license metadata at the root of `package-lock.json`. `--version` synchronizes the three versions and version-specific release URLs. Each identity constant must have exactly one exported string-literal declaration; computed or missing declarations fail before files are written.

Repository metadata changes only when `--repository` is supplied. The command preserves documentation, changelog history, upstream provenance, language source, styles, binary assets, pack data, and unrelated code. Language namespaces and CSS scoping follow the identity through the build. Review the three authored files and generated lock metadata, rebuild, and create the link for the new id. A release also needs its own manually curated changelog entry.

## Manifest defaults

The example module targets Foundry generation 14. `minimum`, `verified` and `maximum` are all `"14"`. The maximum prevents installation or activation on a later generation. When deriving a module, set verified compatibility according to your own runtime tests and review the upper limit on each Foundry upgrade.

Set `compatibility.verified` after testing in the intended Foundry build. See the [verification guide](verification.md) for two-client tests.

Keep `esmodules` pointed at the bundled entry point. Empty `scripts`, `packs`, `packFolders` and `media` arrays provide places to add resources. `persistentStorage` is false until a module needs a persistent package storage directory. The manifest includes repository, README, license, bug tracker and changelog URLs.

## Project layout

| Source                   | Purpose                                                  | Built location                                    |
| ------------------------ | -------------------------------------------------------- | ------------------------------------------------- |
| `src/module.json`        | Module identity, compatibility, and resource paths       | `dist/<module-id>/module.json`                    |
| `src/module.js`          | Runtime entry point                                      | `dist/<module-id>/module.js`                      |
| `src/scripts/`           | Hooks, settings, API, UI, and integrations               | Bundled into the entry or generated chunks        |
| `src/styles/module.scss` | Module styles                                            | `dist/<module-id>/styles/module.css`              |
| `src/lang/`              | Translation JSON                                         | `dist/<module-id>/lang/`                          |
| `src/templates/`         | Handlebars templates                                     | `dist/<module-id>/templates/`                     |
| `src/assets/`            | Images and other static assets                           | `dist/<module-id>/assets/`                        |
| `packs-src/<pack-name>/` | Optional compendium source JSON                          | Compiled separately into the manifest's pack path |
| `build/`                 | Development commands, Vite builds, and release packaging | Excluded from the module                          |
| `wiki/`                  | Development and runtime documentation                    | `dist/<module-id>/wiki/`                          |

The build copies static resources explicitly. It transforms the `__MODULE_ID__` language root structurally and shares that transformation with watch mode and the hot proxy; it does not perform text replacement inside translation values. Vite injects the validated module id as Sass `$module-id`. It does not expose the whole `src` directory as a public directory, and it does not copy JavaScript sources or pack source JSON into the distribution. README, CHANGELOG, and license notices are included.

Assets imported through JavaScript or styles are emitted under `scripts/generated-assets/`. This separate namespace keeps Vite-generated files safe when the static `assets/` directory is synchronized.

Keep runtime imports relative and use the `.js` extension. Read runtime identity from the literal exports in `src/scripts/constants.js`. Keep `MODULE_ID`, `MODULE_TITLE`, and `MODULE_VERSION` consistent with `src/module.json` and `package.json`. `build/identity.js` validates that three-file contract before generating resources.

## Source structure

```text
src/
  module.json                 Package metadata and module identity
  module.js                   Styles and lifecycle entry point
  lang/
    en.json                   English strings under __MODULE_ID__
  styles/
    module.scss               Sass styles with injected $module-id
  templates/
    module-settings.hbs       Reusable settings template
  assets/
    module-icon.svg           Original reusable artwork
  scripts/
    constants.js              Literal identity constants and derived paths
    api.js                    ModuleApi class and readiness contract
    module-registry.js        API attachment and guarded runtime socket alias
    settings.js               Client debug setting registration and access
    settings-reset.js         Reset visible module settings
    handlebars-helpers.js     Module-scoped Handlebars helper registry
    logger.js                 Module-scoped diagnostics
    types.js                  Shared JSDoc typedefs
    wrappers.js               Optional libWrapper integration
    socket/
      module-socket.js        ModuleSocket over native Foundry queries
      handlers.js             Named operations and authorization policies
      socketlib-proxy.js      Optional instance-method compatibility adapter
    hooks/                    init, setup, and ready registration
    applications/
      module-settings.js      ModuleSettingsApplication
    lib/
      libwrapper-shim.js      Attributed optional fallback

build/                        Node.js development, build, and release scripts
tests/                        Built-in Node test runner suites
wiki/                         Configuration, development, runtime, and release guides
.github/workflows/            Checks and explicit publication workflows
.github/RELEASE_TEMPLATE.md    English release installation section
CHANGELOG.md                  Unreleased work and dated version history
foundryconfig.example.json    Portable local configuration example
upstream.json                 Template file hashes and workflow action pins
vite.config.js                JavaScript Vite configuration
```

The manifest’s `esmodules` field tells Foundry to load the generated `module.js` entry. The package declares `main: "module.js"`.

### Filename guidelines

These conventions apply to files under `src/`.

- **Source files** use lowercase letters and hyphens between words, as in `settings-reset.js`.
- **Images, video, audio and other assets** should have filenames without whitespace. When an asset naming convention calls for it, replace spaces with underscores, as in `tavern_ambience.ogg`. Keep role suffixes such as `_PRT` and `_TKN`.

### Where to put media

The image and sound folders use Moulinette's publisher and pack layout. Here, `<module-id>` is the `id` in `src/module.json`, and `shared` is the media collection. When starting a new module, rename the example folder under both `images/custom/` and `sounds/custom/` to your module ID before adding files.

```text
src/assets/
|-- module-icon.svg  # Module icon
|-- images/custom/<module-id>/shared/
|   |-- actors/    # Portrait on an actor sheet (PC, NPC or creature)
|   |-- tokens/    # Token image shown on the scene
|   |-- maps/      # Scene background or battle map
|   |-- tiles/     # Image placed as a tile, such as a rug or a roof
|   |-- items/     # Item icons, including equipment and spells
|   |-- cards/     # Card faces and backs
|   `-- artwork/   # Journal illustrations, handouts and adventure covers
`-- sounds/custom/<module-id>/shared/
    |-- ambience/  # Looping background audio, such as rain
    |-- effects/   # One-shot sounds, such as a bell
    `-- music/     # Music tracks
```

#### Portrait and token filenames

Use the same base name for an actor's portrait and map token. Keep each image in its role folder and add the role suffix immediately before the extension. Prefer `_PRT` for portraits and `_TKN` for tokens, following the Token Variant Art examples `Dragon_PRT.png` and `Dragon_TKN.png`.

| Foundry image         | Preferred filename             | Alternative filename              |
| --------------------- | ------------------------------ | --------------------------------- |
| Actor sheet portrait  | `actors/harbor-guard_PRT.webp` | `actors/harbor-guard_Avatar.webp` |
| Prototype Token image | `tokens/harbor-guard_TKN.webp` | `tokens/harbor-guard_Token.webp`  |

If you use Token Variant Art, configure its **Portrait** and **Token** search filters to match the suffixes you use. For example, include `_PRT` in portrait searches and `_TKN` in token searches. [Token Variant Art search filters](https://github.com/Aedif/TokenVariants/wiki/Search-Filters)

With the module ID `atlas-library`, the installed token path is `modules/atlas-library/assets/images/custom/atlas-library/shared/tokens/harbor-guard_TKN.webp`.

### Where new functionality belongs

Runtime sources are JavaScript ES modules. Use typed JSDoc and type-only JSDoc imports for declarations, so the module runs without a TypeScript compilation step.

Keep lifecycle handlers short. Use them to register or start components. Keep the behavior in the component that owns it.

Small shared services can live in `src/scripts/services/`. Larger features can group their service, hooks, and application under `src/scripts/features/<feature-name>/`. Add these directories when there is real code to put in them.

Keep system-specific assumptions and third-party integrations in dedicated files. Prefer public Foundry APIs and documented hooks. Pass dependencies explicitly when doing so makes the behavior easier to understand or test.

Keep the versioned guides in `wiki/` and Node development, build and release scripts in `build/`. Write documentation, comments, workflow labels and source translations in English. Use `ModuleSettingsApplication` with the registered client debug setting. Register custom Handlebars helpers in the module-scoped registry during `init`.

## Lifecycle and public API

See the [module API reference](api/api.md) for public methods, readiness, and examples for macros and integrations. Keep that page up to date when your module exposes new functionality.

Access the public API through **`game.modules.get(MODULE_ID).api`**. In module source, import `MODULE_ID` from `src/scripts/constants.js`. In the browser console, use the ID from your manifest.

`ModuleApi` exposes `id`, `title`, `version`, `ready`, `status`, `error`, `whenReady`, `open()`, `openSettings()`, `getStatus()`, and the canonical `socket` service. Both opening methods display the settings application.

`init` registers the client debug setting, API, and named query handlers. `setup` reads saved settings and configures logging. `ready` preloads the template, activates the socket service, exposes the runtime alias, and resolves `whenReady`. Foundry does not await hook promises, so integrations must observe this readiness contract.

```js
const api = game.modules.get(MODULE_ID).api;
await api.whenReady;
await api.openSettings();

const socket = api.socket;
const status = await socket.executeAsGM("getStatus", {}, { timeout: 5000 });
console.log(status);
```

After readiness, while the service is active, the public convenience path is **`game.modules.get(MODULE_ID).socket`**. It refers to the same instance as `.api.socket`. The latter remains the canonical service path.

Foundry also uses `module.socket` as a manifest boolean. The runtime alias is installed only when the field can be safely replaced without changing manifest serialization. The source manifest retains its boolean; verify `toObject(true)` and `toJSON()` in a real Foundry smoke test. An unsupported field shape fails initialization instead of overwriting an unknown accessor.

### Native socket service

`ModuleSocket` uses [Foundry's registered queries](https://foundryvtt.com/api/v14/variables/CONFIG.queries.html), [User.query and User.queryMany](https://foundryvtt.com/api/v14/classes/foundry.documents.User.html#query), and the [active GM selection](https://foundryvtt.com/api/v14/classes/foundry.documents.collections.Users.html#activeGM). It implements no additional RPC transport and needs no socketlib dependency or fallback.

Register operations in `src/scripts/socket/handlers.js` using `register(action, handler, { authorize })`. Authorization defaults to GM callers. The included `getStatus` operation explicitly permits active users because it returns a read-only status snapshot. Handlers receive the canonical caller through core's query context; payload fields cannot replace that identity. The caller must also have Foundry's `QUERY_USER` permission.

The service provides `executeAsUser`, `executeAsGM`, `executeForUsers`, `executeForEveryone`, and `executeForOthers`. Multi-user calls preserve core's `Map<User, PromiseSettledResult>`, including individual failures. A timeout ends the wait. The action may still complete, so avoid automatically retrying changes.

See [runtime behavior](runtime.md) for exact signatures, result handling, authorization, lifecycle rules, and multiplayer smoke tests.

### Socketlib-style instance methods

Use the cached `SocketlibProxy` at **`game.modules.get(MODULE_ID).socket.compat`** after readiness, or through the canonical **`.api.socket.compat`** path:

```js
const api = game.modules.get(MODULE_ID).api;
await api.whenReady;
const socket = api.socket.compat;
const status = await socket.executeAsGM("getStatus");
```

The included `getStatus` action is registered on both interfaces. The proxy accepts variadic arguments and a registered handler name or function reference. Its `executeAsGM` and `executeAsUser` calls await results, including `undefined`. Its `executeFor*` broadcasts resolve after initiating queries and report later failures separately. They do not return the native service's per-user result map. The final argument is always handler data, never native timeout options.

This original adapter supports the documented socketlib instance methods. It adds no socketlib dependency, global, factory, readiness hook, wire protocol, or error-class emulation. The native `ModuleSocket` payload/options API remains unchanged. See the [socketlib migration guide](socketlib-migration.md) for registration, authorization, supported methods, and broadcast error reporting.

Reserve the `compat-` and `compat_` action prefixes for the adapter. A registered authorization policy must return `true` explicitly. Handlers receive a frozen sender context, and cleanup removes only registrations the instance owns. Use `onError` to handle recipient failures reported after a broadcast has started.

### Optional libWrapper integration

The integration is available for features that need to wrap a method. The starter itself does not wrap Foundry methods or require the lib-wrapper module.

Features that need the full libWrapper API should declare it as a dependency. The included fallback supports basic wrapping and does not provide the full API or conflict management. Preserve the wrapped function's return value and its `this` binding.

The bundled fallback and the optional full library have separate licenses. See [License](../README.md#license).

## Development commands

Use the [build modes](#build-modes) guide for watch and hot reload behavior. The [types and API documentation](#types-and-api-documentation) section covers `npm run types`, `npm run types:check` and `npm run docs`.

| Command                                                           | Purpose                                                                 |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`                                                     | Create one development build with source maps.                          |
| `npm run watch`                                                   | Rebuild while source and copied resources change.                       |
| `npm run hot`                                                     | Start Vite's local proxy to the running Foundry server.                 |
| `npm run stage`                                                   | Create a staging build.                                                 |
| `npm run build`                                                   | Create the production distribution.                                     |
| `npm run clean`                                                   | Clean managed build output while protecting live compendium data.       |
| `npm run link`                                                    | Link the built module into the configured Foundry Data directory.       |
| `npm run foundry -- --version 14`                                 | Launch a configured Foundry installation.                               |
| `npm run pack`                                                    | Build declared compendiums from source data.                            |
| `npm run unpack`                                                  | Extract declared compendiums back into editable source data.            |
| `npm run rename-module -- --help`                                 | Show the identity-change options.                                       |
| `npm run lint`                                                    | Check JavaScript and JSON/source conventions.                           |
| `npm run format:check`                                            | Check formatting without changing files.                                |
| `npm run format`                                                  | Format project text files.                                              |
| `npm test`                                                        | Run behavioral tests with Node's built-in test runner.                  |
| `npm run verify:package`                                          | Validate a built module and its manifest paths.                         |
| `npm run check`                                                   | Run lint, formatting, tests, build, and package verification.           |
| `npm run release:prepare -- --tag 14.1.1 --repository OWNER/REPO` | Prepare release assets for the given version.                           |
| `npm run upstream:check`                                          | Manually compare approved upstream files against the recorded baseline. |

### Formatting

The Prettier configuration uses a 120-character print width, four-space default indentation, and two spaces for JavaScript, JSON, and YAML. Parser overrides cover stylesheets, HTML, and Handlebars, and the file patterns include `.yaml`, `.mjs`, and `.cjs`.

EditorConfig uses the same indentation rules. Generated output, the npm lockfile, local configuration, and the attributed libWrapper fallback are excluded from formatting. Markdown documentation, including the changelog, is checked. Run `npm run format` before `npm run check` when you change project files.

## Build modes

| Command         | Behavior                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------- |
| `npm run dev`   | One development build, source maps, readable JavaScript, and a development lock file        |
| `npm run watch` | Development build followed by JavaScript/style rebuilds and static-resource synchronization |
| `npm run hot`   | Local Vite proxy, CSS hot updates, and full-page reloads for runtime/static changes         |
| `npm run stage` | Compact local build with the development lock retained                                      |
| `npm run build` | Compact production build without the development lock                                       |
| `npm run clean` | Remove generated files for this module while preserving live compendium packs               |

`BUILD_MODE` is an explicit compile-time constant. Do not infer the configured build mode from `import.meta.env.DEV`: Vite's `--mode development` and `NODE_ENV` are separate settings.

### Watch mode

```sh
npm run watch
```

Vite rebuilds JavaScript and styles. A resource watcher also synchronizes new, changed, and deleted files in `src/lang`, `src/templates`, and `src/assets`, together with `src/module.json`. Reload Foundry after changes.

If you change the module id, stop the watcher, rebuild, and create the new link before restarting. A running watcher refuses to write a new identity into the old module directory.

### Hot mode

Build and link the module once, start Foundry, then run:

```sh
npm run hot
```

Open the Vite URL, normally `http://127.0.0.1:30001`, instead of the direct Foundry URL. Requests outside this module are proxied to Foundry, including its socket connection.

Styles update in place. Runtime JavaScript, manifest, translation, template, and asset changes reload the page. A full reload recreates the hooks and application state. The dev proxy serves a virtual module entry and stylesheet response, so it does not create dummy files in the repository root.

### Output ownership and custom destinations

Builds use `dist/<module-id>`. An ownership marker beside that directory identifies it as generated by this checkout. Cleanup refuses an existing nonempty directory without a matching marker, and it refuses an output directory that is itself a symbolic link.

To build elsewhere:

```sh
npm run build -- --out-root .local-build
```

This produces `.local-build/<module-id>`. Existing sibling directories are not cleaned. Every normal build preserves `packs/` inside its managed module directory, including changes made in Foundry. Release preparation uses a separate staging directory so those editable packs are not accidentally packaged.

## Optional compendium packs

The starter has no required packs. For each pack, add a manifest definition using a unique name and a path such as `packs/example`. Store its editable source JSON under `packs-src/example`. Use the JSON format produced by `unpack` and preserve the CLI’s `_key` fields and the Foundry document IDs.

```sh
npm run pack
npm run unpack
```

`pack` uses the official Foundry CLI to compile source JSON into `dist/<module-id>/packs/example`. `unpack` extracts the built pack back into its source directory, keeping diffs clean when only volatile metadata changed. Declared packs with missing input directories fail with a useful error; they are not silently skipped.

Both commands refuse to replace existing output unless you pass `--force`. Close the Foundry world using the pack before either operation. Unpack changes made in Foundry before rebuilding a pack from source.

```sh
npm run unpack -- --force
npm run pack -- --force
```

These are separate operations for different directions of work; run the one that corresponds to the content you want to preserve. For a newly created pack, make its initial content in Foundry, close the world, and unpack it to create the source JSON.

Use `--pack example` to select one declared pack by name; omitting it processes all declared packs. Both commands accept `--out-root` to target a different module build. Pack sources remain outside `src` and are excluded from the installed module.

## Types and API documentation

| Command               | Output                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `npm run types`       | Generate TypeScript declarations in `.generated/types/`.                                                                 |
| `npm run types:check` | Generate declarations and compile a strict consumer against them, including calls that should be rejected.               |
| `npm run docs`        | Generate the searchable TypeDoc reference at `.generated/reference/index.html`. Documentation warnings fail the command. |

Document JavaScript APIs with typed JSDoc. Use `@import` for type-only dependencies. Declaration generation uses `allowJs`, `declaration` and `emitDeclarationOnly`. TypeScript validates the emitted declarations and the example consumer in a separate strict pass. Vite produces the installable JavaScript. Generated types and HTML stay outside the distribution. After changing a public method, update its documentation and the example in `tests/types/`.

## Verification

```sh
npm run check
```

Install the locked dependencies with `npm ci` before running the checks. When packs are declared, `npm run check` compiles them from `packs-src/` in a temporary directory and verifies them together with the production build. Use `npm run verify:package` to validate the actual contents of an already built and packed installation. They exercise rename behavior with binary assets, cleanup ownership, symlink safety, resource watching, argument handling, and pack path/overwrite checks. Runtime tests verify module behavior using controlled Foundry substitutes. They do not replace a real Foundry smoke test.

After dependencies are installed, verify that both development and production builds contain every manifest resource. In Foundry 14, open the settings application, change the client debug setting, reload, and repeat as a player. Verify the API and socket paths, caller policies, per-user results, and runtime manifest serialization described in the runtime guide. Check that repeated open/close cycles do not add duplicate listeners. For hot mode, test a CSS change and a JavaScript change separately. If adding packs, perform a real CLI pack/unpack round trip with stable document ids before releasing content.

Run `npm run release:prepare -- --tag 14.1.1 --repository your-account/example-module` for isolated preparation using an explicitly chosen version. The Create Release workflow requires that version as a manual input and validates the matching dated changelog entry; the three source identity versions must still agree with one another for development builds. See [releasing](releasing.md) for publication instructions. Preparing files locally does not publish a release or notify an external service.

## Changelog

Maintain [CHANGELOG.md](../CHANGELOG.md) for module users. Record meaningful changes under `Unreleased`, grouped into `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, or `Security` as needed. Explain the user-visible result and include migration instructions when a change requires action.

Keep `src/module.json`, `package.json`, and `MODULE_VERSION` in `src/scripts/constants.js` synchronized for regular development. Before publishing, move the applicable changes into a dated heading for the release version you intend to enter, such as `## [1.2.3] - 2026-11-19`, leaving `Unreleased` available for future work. Keep the newest version first. The release tag must match that changelog entry, but it does not have to match the source metadata versions. A prerelease such as `1.2.3-beta.1` needs its own dated entry.

Release preparation reads the entry for the exact manually requested version and refuses to publish changelog content from `Unreleased` or another version. The workflow includes that entry and the generated installation instructions in the release description while preserving maintainer text outside its managed sections. The packaged module also includes the changelog.

## Distribution and release assets

The build places the installable files under the module ID.

```text
dist/
  <module-id>/
    module.json
    module.js
    styles/
      module.css
    lang/
    templates/
    assets/
    wiki/
    LICENSE
    README.md
    CHANGELOG.md
```

Optional dependency chunks and declared compendium data are included when used. Source code, local configuration, build tools, and development dependencies are not part of the installable package.

Release preparation builds in a separate staging directory and generates two assets.

```text
artifacts/
  module.json
  module.zip
```

The ZIP retains the module directory.

```text
<module-id>/
  module.json
  module.js
  styles/
  lang/
  templates/
  assets/
  ...
```

The attached `module.json` and the manifest inside the ZIP must be byte-identical.

Stable releases follow the latest stable manifest. A prerelease points to the manifest attached to its own tag. To switch channels, install the desired manifest explicitly.

Use the [release guide](releasing.md) for versioned download URLs, stable and prerelease publication, verification and recovery of a draft. If the changelog check fails, correct the notes and start a new run from the updated branch. A retry uses the original commit.

## Tracking template updates

In a module created from this template, run `npm run upstream:check` to see which files have changed on [the JavaScript template’s main branch](https://github.com/p4535992/foundryvtt-module-template). The command compares template files with the hashes in `upstream.json`. Review the changes you want to bring into your module. See the [maintenance guide](upstream.md).

Keep the lockfile and workflow action pins aligned with reviewed revisions. When importing upstream changes, preserve local architectural decisions and update the reviewed file hashes in `upstream.json`. Run the declaration consumer and TypeDoc checks before publishing. Changes to build or release logic also need behavioral tests and package validation in a clean staging directory, separate from live development compendiums.
