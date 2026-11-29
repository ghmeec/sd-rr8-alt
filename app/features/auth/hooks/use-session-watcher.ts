import { useEffect } from "react";
import { useNavigate } from "react-router";
import { endSession, sessionEvents } from "../session";
import { REFRESH_KEY } from "../token-store";

/** Sends the user to /login when the session expires here or is ended in another tab. */
export function useSessionWatcher() {
  const navigate = useNavigate();

  useEffect(() => {
    const here = () => window.location.pathname + window.location.search;
    const toLogin = (reason: string) =>
      navigate(`/login?${new URLSearchParams({ reason, redirectTo: here() })}`, { replace: true });

    const onExpired = () => toLogin("expired");
    const onRemoteLogout = () => toLogin("signed-out");

    // "storage" fires in OTHER tabs only. Refresh token removed = signed out elsewhere.
    // A changed non-null value is just token rotation: ignore.
    const onStorage = (e: StorageEvent) => {
      if (e.key === REFRESH_KEY && e.newValue === null) endSession("remote-logout");
    };

    sessionEvents.addEventListener("expired", onExpired);
    sessionEvents.addEventListener("remote-logout", onRemoteLogout);
    window.addEventListener("storage", onStorage);
    return () => {
      sessionEvents.removeEventListener("expired", onExpired);
      sessionEvents.removeEventListener("remote-logout", onRemoteLogout);
      window.removeEventListener("storage", onStorage);
    };
  }, [navigate]);
}
