/**
 * Register built-in native query actions.
 * @module
 */

/** @import { ModuleStatus, QueryUser } from "../types.js" */

import { moduleApi } from "../api.js";
import { moduleSocket } from "./module-socket.js";

/**
 * Read diagnostics for the client receiving this query.
 * @returns {ModuleStatus}
 */
function getStatus() {
  return moduleApi.getStatus();
}

/**
 * Allow active callers to request module status.
 * @param {QueryUser} user
 * @returns {boolean}
 */
function allowActiveUser(user) {
  return user.active;
}

/**
 * Register native actions on this client during init.
 * @returns {void}
 */
export function registerSocketHandlers() {
  moduleSocket.register("getStatus", getStatus, { authorize: allowActiveUser });
}
