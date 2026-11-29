import { isApiError } from "~/shared/lib/http/api-error";
import { queryClient } from "~/shared/lib/query-client";
import { authQueries } from "./api/queries";
import type { User } from "./model";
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
