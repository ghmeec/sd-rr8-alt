import { isApiError } from "~/shared/lib/http/api-error";
import { queryClient } from "~/shared/lib/query-client";
import { loginRequest, refreshRequest } from "./api/auth.api";
import { authQueries } from "./api/queries";
import type { Credentials } from "./model";
import { tokenStore } from "./token-store";

/** "expired" = server rejected our refresh token; "remote-logout" = another tab signed out */
export const sessionEvents = new EventTarget();

let inFlight: Promise<boolean> | null = null;

/** Many simultaneous 401s share ONE refresh request */
export function refreshSession(): Promise<boolean> {
  inFlight ??= runRefresh().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function runRefresh(): Promise<boolean> {
  const work = async () => {
    // Read inside the lock: another tab may have just rotated the refresh token
    const rt = tokenStore.getRefreshToken();
    if (!rt) return false;
    try {
      tokenStore.set(await refreshRequest(rt));
      return true;
    } catch (e) {
      if (isApiError(e) && e.isClientError) {
        // 400/401/403: the refresh token is dead
        endSession("expired");
        return false;
      }
      throw e; // network/timeout: KEEP the session; caller sees a network error
    }
  };
  // Web Locks: tabs take turns refreshing, so a rotated token is never used twice
  return typeof navigator !== "undefined" && navigator.locks
    ? navigator.locks.request("shopdash:auth-refresh", work)
    : work();
}

export async function login(credentials: Credentials) {
  const tokens = await loginRequest(credentials);
  await queryClient.cancelQueries();
  queryClient.clear(); // never mix data from different users
  tokenStore.set(tokens);
  await queryClient.fetchQuery(authQueries.me());
}

export async function logout() {
  tokenStore.clear(); // other tabs see this via the "storage" event
  await queryClient.cancelQueries();
  queryClient.clear();
}

export function endSession(reason: "expired" | "remote-logout") {
  if (reason === "expired") tokenStore.clear();
  else tokenStore.clearMemory();
  void queryClient.cancelQueries().then(() => queryClient.clear());
  sessionEvents.dispatchEvent(new Event(reason));
}
