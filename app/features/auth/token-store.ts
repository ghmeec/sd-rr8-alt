import { jwtDecode } from "jwt-decode";

export const REFRESH_KEY = "shopdash.refresh";

// localStorage can throw (Safari private mode, storage disabled, quota exceeded)
const storage = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* fall back to memory-only */
    }
  },
  remove: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* noop */
    }
  },
};

let accessToken: string | null = null;
let accessExpiresAt = 0;

const readExpiry = (jwt: string) => {
  try {
    const { exp } = jwtDecode<{ exp?: number }>(jwt);
    return exp ? exp * 1000 : 0;
  } catch {
    return 0;
  }
};

/** The ONLY module that knows where tokens live. Access token: memory. Refresh token: localStorage. */
export const tokenStore = {
  getAccessToken: () => accessToken,
  getRefreshToken: () => storage.get(REFRESH_KEY),
  hasSession: () => storage.get(REFRESH_KEY) !== null,
  /** True if the access token is valid for at least `skewMs` more */
  isAccessFresh: (skewMs = 30_000) => accessToken !== null && Date.now() < accessExpiresAt - skewMs,
  set(t: { accessToken: string; refreshToken: string }) {
    accessToken = t.accessToken;
    accessExpiresAt = readExpiry(t.accessToken);
    storage.set(REFRESH_KEY, t.refreshToken);
  },
  clearMemory() {
    accessToken = null;
    accessExpiresAt = 0;
  },
  clear() {
    tokenStore.clearMemory();
    storage.remove(REFRESH_KEY);
  },
};
