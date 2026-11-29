/**
 * Dependency inversion: shared/http needs tokens, but shared/ must not import features/auth.
 * The auth feature registers an implementation at startup (see features/auth/install.ts).
 */
export type AuthBridge = {
  getAccessToken(): string | null;
  /** Runs before every authenticated request (proactive refresh) */
  beforeRequest(): Promise<void>;
  /** Called after a 401. Resolves true if the request should be retried once. */
  handleUnauthorized(): Promise<boolean>;
};

let bridge: AuthBridge | null = null;
export const setAuthBridge = (b: AuthBridge) => {
  bridge = b;
};
export const getAuthBridge = () => bridge;
