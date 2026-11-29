import { useQuery } from "@tanstack/react-query";
import { authQueries } from "../api/queries";
import type { Permission, Role } from "../model";
import { type AccessRule, canAccess, hasPermission, hasRole } from "../permissions";
import { tokenStore } from "../token-store";

export function useCurrentUser() {
  const { data } = useQuery({
    ...authQueries.me(),
    enabled: tokenStore.hasSession(),
  });
  return data ?? null;
}

export function useCan(rule: AccessRule): boolean {
  const user = useCurrentUser();
  return canAccess(user, rule);
}

export function useHasPermission(permission: Permission): boolean {
  const user = useCurrentUser();
  return hasPermission(user, permission);
}

export function useHasRole(role: Role): boolean {
  const user = useCurrentUser();
  return hasRole(user, role);
}
