import { data } from "react-router";
import { isApiError } from "./http/api-error";

export function notFound(message = "Not found"): never {
  throw data(message, { status: 404, statusText: "Not Found" });
}

export function forbidden(message = "You don't have permission to view this."): never {
  throw data(message, { status: 403, statusText: "Forbidden" });
}

/** API 404/403 become proper route responses; everything else bubbles up unchanged */
export async function withRouteErrors<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (isApiError(e) && e.kind === "http" && (e.status === 404 || e.status === 403)) {
      throw data(e.message, { status: e.status });
    }
    throw e;
  }
}
