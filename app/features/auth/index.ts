// Public API of the auth feature
export { authQueries } from "./api/queries";
export { Can } from "./components/can";
export { requireAccess, requirePermission, requireRole, requireUser, userContext } from "./context";
export {
  getSessionUser,
  loginPath,
  requireAccessMiddleware,
  requirePermissionMiddleware,
  requireRoleMiddleware,
  safeRedirect,
} from "./guards";
export { useCan, useCurrentUser, useHasPermission, useHasRole } from "./hooks/use-auth";
export { useSessionWatcher } from "./hooks/use-session-watcher";
export { installAuth } from "./install";
export {
  type Credentials,
  PERMISSIONS,
  type Permission,
  ROLES,
  type Role,
  type User,
} from "./model";
export {
  type AccessRule,
  canAccess,
  getPermissionsForRole,
  hasAllPermissions,
  hasAnyPermission,
  hasAnyRole,
  hasPermission,
  hasRole,
  PERMISSION_META,
  ROLE_META,
  ROLE_PERMISSIONS,
  resolvePermissions,
} from "./permissions";
export { login, logout } from "./session";
