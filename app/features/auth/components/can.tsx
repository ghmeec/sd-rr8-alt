import type { ReactNode } from "react";
import { useCan } from "../hooks/use-auth";
import type { AccessRule } from "../permissions";

type CanProps = AccessRule & {
  children: ReactNode;
  fallback?: ReactNode;
};

/** Renders `children` only when the current user satisfies the role/permission rule. */
export function Can({ role, permission, match, children, fallback = null }: CanProps) {
  const allowed = useCan({ role, permission, match });
  return allowed ? children : fallback;
}
