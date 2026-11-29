// Public API of the auth feature
export { authQueries } from "./api/queries";
export { requireUser, userContext } from "./context";
export { getSessionUser, loginPath, safeRedirect } from "./guards";
export { useSessionWatcher } from "./hooks/use-session-watcher";
export { installAuth } from "./install";
export type { Credentials, Role, User } from "./model";
export { login, logout } from "./session";
