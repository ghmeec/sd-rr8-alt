import { useCallback } from "react";
import { useBeforeUnload, useBlocker } from "react-router";

/** Blocks in-app navigation (render a dialog from the returned blocker) and tab close/reload. */
export function useUnsavedChangesGuard(when: boolean) {
  const blocker = useBlocker(
    // Only block when leaving the page. Submitting to the same URL must pass through.
    ({ currentLocation, nextLocation }) => when && currentLocation.pathname !== nextLocation.pathname,
  );
  useBeforeUnload(
    useCallback(
      (e: BeforeUnloadEvent) => {
        if (when) {
          e.preventDefault();
          e.returnValue = "";
        }
      },
      [when],
    ),
  );
  return blocker;
}
