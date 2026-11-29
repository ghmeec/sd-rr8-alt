import { PERMISSIONS, type Permission, type Role, type User } from "./model";

export type AccessRule = {
  role?: Role | readonly Role[];
  permission?: Permission | readonly Permission[];
  /** When multiple permissions are given: "all" (default) requires every one; "any" requires at least one. */
  match?: "all" | "any";
};

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: PERMISSIONS,
  moderator: ["products:read", "products:create", "products:update", "products:update-stock"],
  user: ["products:read"],
};

export const ROLE_META: Record<Role, { label: string; description: string }> = {
  admin: {
    label: "Admin",
    description: "Full catalog access, including product deletion and access control overview.",
  },
  moderator: {
    label: "Moderator",
    description: "Can view, create, and edit products and adjust stock levels, but cannot delete products.",
  },
  user: {
    label: "User",
    description: "Read-only access to the dashboard and product catalog.",
  },
};

export const PERMISSION_META: Record<Permission, { label: string; description: string }> = {
  "products:read": { label: "View products", description: "Browse product listings and product details." },
  "products:create": { label: "Create products", description: "Add new products to the catalog." },
  "products:update": { label: "Edit products", description: "Modify product details, pricing, and metadata." },
  "products:update-stock": { label: "Adjust stock", description: "Increment or decrement product inventory counts." },
  "products:delete": { label: "Delete products", description: "Permanently remove products from the catalog." },
  "access:read": { label: "View access control", description: "Inspect role and permission definitions." },
};

const KNOWN_PERMISSIONS = new Set<string>(PERMISSIONS);

export function isPermission(value: string): value is Permission {
  return KNOWN_PERMISSIONS.has(value);
}

export function getPermissionsForRole(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

/**
 * Resolves effective permissions for a user.
 * Uses explicit server-provided permissions when present (ignoring unknown tokens),
 * otherwise falls back to the canonical role-to-permission mapping.
 */
export function resolvePermissions(role: Role, explicit?: readonly string[]): readonly Permission[] {
  if (!explicit) return ROLE_PERMISSIONS[role];
  return Array.from(new Set(explicit.filter(isPermission)));
}

export function hasPermission(user: Pick<User, "permissions"> | null | undefined, permission: Permission): boolean {
  return Boolean(user?.permissions.includes(permission));
}

export function hasAnyPermission(
  user: Pick<User, "permissions"> | null | undefined,
  permissions: readonly Permission[],
): boolean {
  if (!user) return false;
  return permissions.some((p) => user.permissions.includes(p));
}

export function hasAllPermissions(
  user: Pick<User, "permissions"> | null | undefined,
  permissions: readonly Permission[],
): boolean {
  if (!user) return false;
  return permissions.every((p) => user.permissions.includes(p));
}

export function hasRole(user: Pick<User, "role"> | null | undefined, role: Role): boolean {
  return user?.role === role;
}

export function hasAnyRole(user: Pick<User, "role"> | null | undefined, roles: readonly Role[]): boolean {
  if (!user) return false;
  return roles.includes(user.role);
}

const toArray = <T>(value: T | readonly T[]): readonly T[] => (Array.isArray(value) ? value : [value as T]);

export function canAccess(user: Pick<User, "role" | "permissions"> | null | undefined, rule: AccessRule): boolean {
  if (!user) return false;

  if (rule.role !== undefined && !hasAnyRole(user, toArray(rule.role))) {
    return false;
  }

  if (rule.permission !== undefined) {
    const permissions = toArray(rule.permission);
    const ok = rule.match === "any" ? hasAnyPermission(user, permissions) : hasAllPermissions(user, permissions);
    if (!ok) return false;
  }

  return true;
}
