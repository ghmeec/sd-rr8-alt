import { isHTTPError, isNetworkError, isTimeoutError, SchemaValidationError } from "ky";
import { ApiError } from "./api-error";

const isAbort = (e: unknown) => e instanceof DOMException && e.name === "AbortError";

export function normalizeError(e: unknown): unknown {
  if (e instanceof ApiError) return e;
  // Cancellations must pass through untouched: React Router and TanStack Query rely on them
  if (isAbort(e)) return e;

  if (isHTTPError(e)) {
    const body = e.data as { message?: unknown } | undefined;
    return new ApiError({
      kind: "http",
      status: e.response.status,
      message: typeof body?.message === "string" ? body.message : `Request failed (${e.response.status})`,
      details: e.data,
      cause: e,
    });
  }
  if (isTimeoutError(e)) {
    return new ApiError({ kind: "timeout", message: "The server took too long to respond.", cause: e });
  }
  if (isNetworkError(e)) {
    return new ApiError({
      kind: "network",
      message: navigator.onLine ? "We couldn't reach the server." : "You appear to be offline.",
      cause: e,
    });
  }
  if (e instanceof SchemaValidationError) {
    // The backend's response shape changed: a bug to report, not a user mistake
    if (import.meta.env.DEV) console.error("[contract]", e.issues);
    return new ApiError({
      kind: "contract",
      message: "We received an unexpected response.",
      details: e.issues,
      cause: e,
    });
  }
  return new ApiError({ kind: "unknown", message: "Something went wrong.", cause: e });
}
