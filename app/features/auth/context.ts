import { createContext, type RouterContextProvider } from "react-router";
import { forbidden } from "~/shared/lib/route-errors";
import type { Permission, Role, User } from "./model";
import { type AccessRule, canAccess } from "./permissions";

export const userContext = createContext<User | null>(null);

/** For loaders/actions under the protected layout: middleware guarantees a user. */
export function requireUser(context: Readonly<RouterContextProvider>): User {
  const user = context.get(userContext);
  if (!user) throw new Error("requireUser() called outside the protected layout");
  return user;
}

/** Ensures the signed-in user satisfies an access rule, otherwise throws a 403 route error. */
export function requireAccess(context: Readonly<RouterContextProvider>, rule: AccessRule, message?: string): User {
  const user = requireUser(context);
  if (!canAccess(user, rule)) forbidden(message);
  return user;
}

/** Ensures the signed-in user has the required permission(s), otherwise throws a 403 route error. */
export function requirePermission(
  context: Readonly<RouterContextProvider>,
  permission: Permission | readonly Permission[],
  options?: { match?: "all" | "any"; message?: string },
): User {
  return requireAccess(context, { permission, match: options?.match }, options?.message);
}

/** Ensures the signed-in user has one of the allowed roles, otherwise throws a 403 route error. */
export function requireRole(
  context: Readonly<RouterContextProvider>,
  role: Role | readonly Role[],
  message?: string,
): User {
  return requireAccess(context, { role }, message);
}
