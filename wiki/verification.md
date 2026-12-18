# Verification

## Version 14.0.0

Version 14.0.0 adds the ModuleApi readiness and settings contract, explicit identity constants, and native Foundry 14 queries. Development dependencies are pinned in package.json and resolved in the committed package-lock.json; use npm ci for reproducible installations.

The validation gates for this release include:

- ESLint for JavaScript and a source-contract check for JSON, the three identity files, literal constants, version equality, and translation roots matching the manifest ID.
- Prettier formatting checks using the repository's configuration.
- Behavioral tests with the built-in Node test runner for API readiness, native query registration, caller authorization, per-user results, guarded socket alias serialization, and targeted identity changes.
- API contract tests for the setting accessors and their type, range, choice and color validation, the custom border flags of a token, the effective border style with the hidden token opacity, and the read-only hidden token alpha.
- Border rendering tests for the shape resolution, the non-mutating hexagon border, opacity and offset handling, and border visibility rules.
- Release tests for tag creation, stable and prerelease policies, interrupted uploads, draft recovery, and publication guards.
- A production Vite build and distribution validation, including structural language namespaces, injected Sass identity, and reusable settings resources.
- An isolated release build, exact-tag manifest validation, ZIP layout and checksum checks, and byte-for-byte comparison of both manifest copies.

Publication uses the explicit version entered in the Create Release workflow and requires its exact dated changelog entry. Source manifest, package, and literal MODULE_VERSION remain synchronized for development builds; release packaging stamps the selected version only into generated artifacts. Tags use strict, unprefixed SemVer. The stable channel rejects prerelease suffixes; the prerelease channel requires one.

Run `npm run check` before preparing a release. It builds the module, compiles declared source packs in a temporary directory, and verifies the combined distribution. The check leaves development compendiums in place. The GitHub Check workflow uses the same command. The Create Release workflow repeats these checks for both channels and verifies the uploaded module.json and module.zip before publishing the release.

The border rendering tests cover the shape resolution of the token, the non-mutating hexagon border, frame and fill opacity including zero, the border offset, and the visibility rules that hide borders of tokens the current user cannot see. They use controlled PIXI doubles and do not establish real canvas rendering.

These controlled tests validate the module contracts without establishing real Foundry delivery. Remote calls use only Foundry's native query transport; the module ships no socketlib dependency or compatibility adapter.

## Legacy v14.0.0 baseline

The initial release was published on 2026-11-19 under the legacy tag `v14.0.0`, from commit `f1b35fb1f6bf8e0fc3de3ef062766b5f71565558`. Its tag and published assets remain the historical record. The first release was prepared with Node.js 24.22.3 and npm 11.9.0.

The current API, identity, native-query, and border checks above describe the rewritten module released under the unprefixed tag `14.0.0`; they do not retroactively verify those features in the original `v14.0.0` artifact. Publication uses unprefixed tags and preserves the original prefixed tag.

## Build tools on Foundry 14.371

On 2026-12-02, the build tools were checked with the official Foundry 14.371 Node distribution and Node 24.22.3. On a clean checkout with a declared Scene pack, `npm run check` passed before any development pack existed. The Foundry CLI compiled and extracted a Scene with an embedded Level, preserving both document IDs. The `BaseModule` schema from 14.371 validated the release manifest. The LevelDB driver bundled with that build opened the database from the release ZIP and read both records.

The launcher selected the configured Node entry point and user data directory. Foundry reported generation 14, build 371 and requested a license signature. The test environment blocked the local listening socket, so the session ended before a world or browser client could connect.

## Foundry runtime validation

On 2026-12-02, the production build loaded in a licensed Foundry 14.371 world running D&D5e 6.1.2 with separate GM and player browser sessions. Both clients reached API readiness. The loaded manifest reported `minimum`, `verified` and `maximum` as `"14"`.

The player opened and closed the settings window, received the correct module status from the GM through the native socket, and received successful results from both connected users in a native broadcast. The service rejected a GM-only action from the player and a query to an unknown user ID. The runtime socket alias matched the API service and both manifest serializers preserved the true socket flag. No uncaught browser errors were observed during these checks.

On 2026-12-18, the production build was checked again on Foundry 14.371 with D&D5e 6.1.2 in a lab world with GM and player sessions. The API contract returned the 28 registered settings, rejected an unknown key, an invalid choice, an out-of-range opacity, a non-hexadecimal color and an unknown custom border option, and redrew the token borders after a setting write. The custom border round-trip stored and cleared the token flags, and the effective border style reported the custom border with the hidden token opacity `0.5`. The border geometry followed the square, circular and hexagonal token shapes, the hidden token border reported opacity `0.5` for the GM and no border reached the player. No uncaught browser errors were observed.

Repeat the [runtime smoke tests](runtime.md) after changing the template in a derived module. The runtime result above covers the named scenarios on build 14.371.

## Maintaining the verification record

Keep release-specific test results separate from compatibility claims. Adding a dependency, integration, compendium, or permission-sensitive feature may require additional focused checks. Record the exact Foundry build and client roles used when completing runtime validation.
