/**
 * Types shared by the module API, settings application and native Foundry query service.
 * @module
 */

/**
 * Status of the module lifecycle.
 * @typedef {"initializing" | "ready" | "failed"} LifecycleStatus
 */

/**
 * Diagnostics reported by both local and remote getStatus.
 * @typedef {{id: string, title: string, version: string, ready: boolean, status: LifecycleStatus, socketActive: boolean, socketProvider: string | null}} ModuleStatus
 */

/**
 * Values accepted by the native Foundry query transport.
 * @typedef {null | boolean | number | string | JsonValue[] | {[key: string]: JsonValue}} JsonValue
 */

/**
 * Query payload at the transport boundary.
 * @typedef {{[key: string]: JsonValue} | JsonValue[]} JsonPayload
 */

/**
 * Client-side query timeout in milliseconds.
 * @typedef {{timeout?: number}} QueryOptions
 */

/**
 * User identity supplied by Foundry to an action receiver.
 * @typedef {{id: string, name?: string, isGM: boolean, active: boolean}} QueryUser
 */

/**
 * Canonical sender context supplied to a native action.
 * @typedef {{user: QueryUser}} QueryContext
 */

/**
 * Select the result type of a built-in or custom action.
 * @template {string} A
 * @typedef {A extends "getStatus" ? ModuleStatus : JsonValue} QueryResult
 */

/**
 * Active recipients and individual outcomes returned by Foundry queryMany.
 * @template T
 * @typedef {Map<QueryUser, PromiseSettledResult<T>>} UserResults
 */

/**
 * @callback QueryHandler - Receive a validated JSON payload and the canonical sender.
 * @param {JsonPayload} payload - Action data.
 * @param {QueryContext} context - Sender supplied by Foundry.
 * @returns {JsonValue | Promise<JsonValue>}
 */

/**
 * @callback Authorize - Authorize a native request before its handler runs.
 * @param {QueryUser} user - Authenticated sender.
 * @param {JsonPayload} payload - Validated action data.
 * @returns {boolean | Promise<boolean>}
 */

/**
 * Public operations of the rendered settings window.
 * @typedef {object} SettingsView
 * @property {string} id - Application identifier.
 * @property {boolean} rendered - Whether the window is open.
 * @property {(options?: {force?: boolean}) => Promise<unknown>} render - Render or refresh the application.
 * @property {() => Promise<unknown>} close - Close the application.
 */

/**
 * Data consumed by the diagnostics template.
 * @typedef {{moduleTitle: string, version: string, icon: string, enabled: boolean, issueTrackerUrl: string | null, labels: Record<string, string>}} SettingsContext
 */

/**
 * Foundry module record with separate runtime aliases and serialized metadata.
 * @typedef {object} ModuleRecord
 * @property {string} id - Module identifier.
 * @property {string} version - Installed version.
 * @property {typeof import("./api.js").moduleApi} [api] - Macro API installed during init.
 * @property {boolean | import("./socket/module-socket.js").ModuleSocket} socket - Manifest flag before activation or runtime query service.
 * @property {(source?: boolean) => {socket: boolean}} toObject - Read serialized data, including the original socket flag.
 * @property {() => {socket: boolean}} toJSON - Return JSON-compatible manifest data.
 */

/**
 * Active Foundry user targeted by a native query.
 * @typedef {object} TransportUser
 * @property {string} id - World user identifier.
 * @property {string} [name] - Display name.
 * @property {boolean} isGM - Whether the user is a GM.
 * @property {boolean} active - Whether the user is connected.
 * @property {(permission: string) => boolean} can - Check a named Foundry permission.
 * @property {(name: string, payload: JsonPayload, options: QueryOptions) => Promise<JsonValue>} query - Send a named query to this user.
 */

/**
 * Foundry world state used to select recipients.
 * @typedef {object} QueryGame
 * @property {TransportUser} user - Local caller.
 * @property {QueryUsers} users - World user collection.
 */

/**
 * Optional bindings for the native transport.
 * @typedef {object} SocketEnvironment
 * @property {string} [moduleId] - Namespace for registered actions.
 * @property {number} [timeout] - Default query timeout in milliseconds.
 * @property {() => QueryGame} [getGame] - Resolve the active world.
 * @property {() => {queries: Record<string, unknown>}} [getConfig] - Resolve the native query registry.
 * @property {() => UserQueryClass} [getUserClass] - Resolve the Foundry class implementing multi-user queries.
 */

/**
 * Query validated on the sending client.
 * @typedef {{game: QueryGame, name: string, options: QueryOptions}} PreparedQuery
 */

/**
 * Registry entry retained to verify ownership at removal.
 * @typedef {{name: string, handler: QueryHandler, authorize: Authorize, receiver: QueryHandler, registry: Record<string, unknown>, descriptor?: PropertyDescriptor}} QueryRegistration
 */

/**
 * User collection methods used for native query routing.
 * @typedef {object} QueryUsers
 * @property {TransportUser | null} [activeGM] - Primary active GM.
 * @property {(id: string) => TransportUser | undefined} get - Resolve a user by ID.
 * @property {(predicate: (user: TransportUser) => boolean) => TransportUser[]} filter - Select recipients.
 */

/**
 * Static native user query API provided by Foundry.
 * @typedef {object} UserQueryClass
 * @property {(users: TransportUser[], name: string, payload: JsonPayload, options: QueryOptions) => Promise<UserResults<JsonValue>>} queryMany - Dispatch one query to multiple users and collect their outcomes.
 */

/**
 * Settings application constructor returned by the Foundry Handlebars mixin.
 * @typedef {new (options?: Record<string, unknown>) => SettingsView} SettingsApplicationConstructor
 */

/**
 * Inner and outer colors resolved for a token faction border.
 * @typedef {object} FactionBorderColors
 * @property {any} INT - Inner border color.
 * @property {any} EX - Outer border color.
 * @property {string} [INT_S] - Inner border color as authored text.
 * @property {string} [EX_S] - Outer border color as authored text.
 */

/**
 * Custom border values stored on a token document.
 * @typedef {object} TokenCustomBorder
 * @property {boolean} customBorder - Whether the token uses custom border colors and opacities.
 * @property {string | null} colorInt - Inner color, or null when the token has no override.
 * @property {string | null} colorExt - Outer color, or null when the token has no override.
 * @property {number | null} frameOpacity - Frame opacity, or null when the token has no override.
 * @property {number | null} baseOpacity - Fill opacity, or null when the token has no override.
 */

/**
 * Effective rendering state of the faction border of a token.
 * @typedef {object} TokenBorderStyle
 * @property {boolean} enabled - Whether the token draws its border unless another rule hides it.
 * @property {boolean} hidden - Whether the token is hidden from the players.
 * @property {number} alpha - Opacity of the border container: 0.5 when hidden, 1 otherwise.
 * @property {number} frameOpacity - Effective opacity of the frame.
 * @property {number} baseOpacity - Effective opacity of the fill.
 * @property {boolean} customBorder - Whether the token uses custom border colors and opacities.
 * @property {import("./models.js").FactionBorderGraphics | undefined} colors - Effective inner and outer colors.
 */

/**
 * Data consumed by the token configuration tab template.
 * @typedef {object} TokenConfigContext
 * @property {string} moduleId - Module identifier used by the flag paths.
 * @property {Record<string, string>} labels - Localization keys for the tab labels.
 * @property {boolean} enableBorder - Whether the token border is enabled.
 * @property {boolean} customBorder - Whether the token uses custom border colors.
 * @property {string} customColorInt - Inner color of the token border.
 * @property {string} customColorExt - Outer color of the token border.
 * @property {number} customFrameOpacity - Opacity of the token border frame.
 * @property {number} customBaseOpacity - Opacity of the token border fill.
 */

/**
 * Data consumed by the custom border dialog template.
 * @typedef {object} CustomBorderDialogContext
 * @property {string} moduleId - Module identifier used by the flag paths.
 * @property {Record<string, string>} labels - Localization keys for the dialog labels.
 * @property {boolean} currentCustomBorder - Whether custom colors are currently enabled.
 * @property {string} currentCustomColorTokenInt - Current inner color.
 * @property {string} currentCustomColorTokenExt - Current outer color.
 * @property {number} currentCustomColorTokenFrameOpacity - Current frame opacity.
 * @property {number} currentCustomColorTokenBaseOpacity - Current fill opacity.
 */

export {};
