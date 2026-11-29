import { setAuthBridge } from "~/shared/lib/http/auth-bridge";
import { refreshSession } from "./session";
import { tokenStore } from "./token-store";

/** Plugs token handling into shared/http. Safe at module load (no browser APIs touched). */
export function installAuth() {
  setAuthBridge({
    getAccessToken: tokenStore.getAccessToken,
    async beforeRequest() {
      if (tokenStore.hasSession() && !tokenStore.isAccessFresh()) await refreshSession();
    },
    handleUnauthorized: () => (tokenStore.hasSession() ? refreshSession() : Promise.resolve(false)),
  });
}
