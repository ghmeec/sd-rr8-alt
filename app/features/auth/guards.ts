import type { RouterContextProvider } from "react-router";
import { isApiError } from "~/shared/lib/http/api-error";
import { queryClient } from "~/shared/lib/query-client";
import { authQueries } from "./api/queries";
import { requireAccess, requirePermission, requireRole } from "./context";
import type { Permission, Role, User } from "./model";
import type { AccessRule } from "./permissions";
import { endSession } from "./session";
import { tokenStore } from "./token-store";

/** null = not signed in. Cached by TanStack Query, so cheap to call on every navigation. */
export async function getSessionUser(): Promise<User | null> {
  if (!tokenStore.hasSession()) return null;
  try {
    return await queryClient.ensureQueryData(authQueries.me());
  } catch (e) {
    if (isApiError(e) && e.status === 401) {
      endSession("expired");
      return null;
    }
    throw e; // offline/5xx: show an error page, don't log out
  }
}

export function loginPath(request: Request, reason?: "expired") {
  const url = new URL(request.url);
  const sp = new URLSearchParams({ redirectTo: url.pathname + url.search });
  if (reason) sp.set("reason", reason);
  return `/login?${sp}`;
}

/** Blocks open redirects: only same-origin paths, never "//evil.com" or "/\evil.com" */
export function safeRedirect(to: FormDataEntryValue | string | null | undefined, fallback = "/") {
  if (typeof to !== "string" || !to.startsWith("/") || to.startsWith("//") || to.startsWith("/\\")) {
    return fallback;
  }
  return to;
}

type GuardMiddleware = (args: { context: Readonly<RouterContextProvider> }) => void;

/** Child-route middleware enforcing an RBAC access rule before any loader or action runs. */
export function requireAccessMiddleware(rule: AccessRule, message?: string): GuardMiddleware {
  return ({ context }) => {
    requireAccess(context, rule, message);
  };
}

/** Child-route middleware enforcing permission(s) before any loader or action runs. */
export function requirePermissionMiddleware(
  permission: Permission | readonly Permission[],
  options?: { match?: "all" | "any"; message?: string },
): GuardMiddleware {
  return ({ context }) => {
    requirePermission(context, permission, options);
  };
}

/** Child-route middleware enforcing role(s) before any loader or action runs. */
export function requireRoleMiddleware(role: Role | readonly Role[], message?: string): GuardMiddleware {
  return ({ context }) => {
    requireRole(context, role, message);
  };
}
