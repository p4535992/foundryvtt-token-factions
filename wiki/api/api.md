# Module API

Macros and other modules can access the API at `game.modules.get(MODULE_ID).api` after Foundry's `init` hook. In a running world, try this in the browser console. Use the ID from your module manifest if you have renamed the module.

```js
const api = game.modules.get("token-factions").api;
await api.whenReady;
console.log(api.getStatus());
await api.openSettings();
```

## Editor support

From a checkout, run `npm ci` and `npm run types`. A JavaScript macro source at the checkout root can use the generated public interface through a JSDoc import.

```js
/** @param {typeof import("./.generated/types/src/scripts/api.js").moduleApi} api */
export async function inspectModule(api) {
    return (await api.whenReady).getStatus();
}
```

## Readiness and status

- `id`, `title`, and `version` identify the running module.
- `status` starts as `"initializing"` and becomes `"ready"` or `"failed"`. The boolean `ready` is true once initialization succeeds.
- `whenReady` resolves to the API instance on success. If initialization fails, it rejects with the same `Error` exposed by `error`. Before a failure, `error` is `null`.
- `getStatus()` returns a snapshot with `id`, `title`, `version`, `ready`, `status`, `socketActive`, and `socketProvider`. The provider is `"foundry"` while the service is active and `null` otherwise.
- `openSettings()` and its alias `open()` wait for readiness and return a promise for the rendered settings application.

An integration that starts before the module can register a listener for the module-specific ready hook. Foundry passes the initialized API to the callback.

```js
Hooks.once("token-factions.ready", (api) => {
    console.log(api.getStatus());
});
```

## Remote calls

After `await api.whenReady`, use `api.socket` for named calls to other clients. The active service is also available at `game.modules.get(MODULE_ID).socket`. The built-in `getStatus` action returns the receiving client's status snapshot.

```js
const gmStatus = await api.socket.executeAsGM("getStatus", {}, { timeout: 5000 });
console.log(gmStatus);
```

- `executeAsGM(action, payload?, options?)` and `executeAsUser(action, userId, payload?, options?)` return a promise for one recipient's result. The GM call requires an active GM.
- `executeForUsers(action, userIds, payload?, options?)`, `executeForEveryone(action, payload?, options?)`, and `executeForOthers(action, payload?, options?)` return a promise for a map keyed by Foundry user, with a fulfilled or rejected result for each recipient.
- The payload defaults to `{}` and accepts a JSON object or array. Set `options.timeout` in milliseconds to limit how long the caller waits. Remote calls require Foundry's `QUERY_USER` permission and the action's authorization.

See the [runtime guide](../runtime.md) for action registration and authorization, and the [socketlib migration guide](../socketlib-migration.md) for the optional `api.socket.compat` interface.

## Faction borders

These methods read and change the faction border of tokens on the canvas. They accept a token identifier or a token name and never throw for an unknown token: they warn through `ui.notifications` and return the documented fallback. An empty or non-string reference throws an `Error`.

```js
const api = game.modules.get("token-factions").api;
await api.whenReady;

await api.setEnableTokenBorderFaction("Goblin Boss", false);
await api.setEnableTokensBorderFaction(["Goblin A", "Goblin B"], true);
console.log(await api.isTokenBorderEnabled("Goblin Boss"));
console.log(await api.getTokenBorderFactionColor("Goblin Boss"));
await api.updateAllTokens();
console.log(await api.setSceneTokensBorderFaction(false));
console.log(await api.toggleSceneTokensBorderFaction());
```

- `setEnableTokenBorderFaction(tokenIdOrName, enabled)` stores the `enableBorder` flag on the token document and returns a promise for `void`. A flag write failure is logged and rethrown.
- `setEnableTokensBorderFaction(tokenIdsOrNames, enabled)` applies the same flag to every reference with `Promise.allSettled` and logs one warning when some tokens failed. A non-array argument throws an `Error`.
- `isTokenBorderEnabled(tokenIdOrName)` returns the stored flag, or the `enable-default` world setting when the token has no flag. It returns `false` for an unknown token or a read failure.
- `getTokenBorderFactionColor(tokenIdOrName)` returns `{ INT, EX }` with `Color` instances. Custom token colors win over the disposition, party and actor-folder colors from the module settings. It returns `undefined` for an unknown token or a read failure.
- `updateAllTokens()` redraws every token on the canvas and returns a promise for `void`.
- `setSceneTokensBorderFaction(enabled)` stores the flag on every token of the active scene and resolves with the number of updated tokens. A non-boolean argument throws a `TypeError`.
- `toggleSceneTokensBorderFaction()` disables the scene borders when at least one token of the scene draws its border and enables them otherwise. It resolves with the applied state. The same action is available from the token scene control button and from the `Ctrl+Shift+B` keybinding reserved to game masters.

## Documenting a derived module

Keep this page as the public API reference for your module. When you expose a method or remote action, document its name, arguments, result, readiness and permission requirements, and a working example.
