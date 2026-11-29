import ky, { type Options } from "ky";
import type { z } from "zod";
import { env } from "~/shared/config/env";
import { isApiError } from "./api-error";
import { getAuthBridge } from "./auth-bridge";
import { normalizeError } from "./normalize-error";

/** No auth header. Used for login/refresh (which would otherwise loop). */
export const publicHttp = ky.create({
  prefix: env.VITE_API_URL,
  timeout: 10_000, // per attempt
  totalTimeout: 25_000, // overall budget including retries
  retry: {
    limit: 2,
    methods: ["get", "head", "options"], // never auto-retry non-idempotent requests
    statusCodes: [408, 429, 500, 502, 503, 504],
    backoffLimit: 4_000,
    jitter: true,
    retryOnTimeout: true,
  },
});

/** Authenticated instance: reads the token at send time, so a retry picks up a refreshed token. */
export const http = publicHttp.extend({
  hooks: {
    beforeRequest: [
      ({ request }) => {
        const token = getAuthBridge()?.getAccessToken();
        if (token) request.headers.set("Authorization", `Bearer ${token}`);
      },
    ],
  },
});

/** proactive refresh → call → on 401: refresh and retry exactly once */
async function withAuth<T>(run: () => Promise<T>): Promise<T> {
  const auth = getAuthBridge();
  await auth?.beforeRequest();
  try {
    return await run();
  } catch (e) {
    const err = normalizeError(e);
    if (auth && isApiError(err) && err.status === 401 && (await auth.handleUnauthorized())) {
      try {
        return await run();
      } catch (e2) {
        throw normalizeError(e2);
      }
    }
    throw err;
  }
}

// ky infers results via Standard Schema; for zod schemas that equals z.output<S>
export function apiGet<S extends z.ZodType>(path: string, schema: S, options?: Options): Promise<z.output<S>> {
  return withAuth(() => http.get(path, options).json(schema) as Promise<z.output<S>>);
}

export function apiSend<S extends z.ZodType>(
  method: "post" | "put" | "patch" | "delete",
  path: string,
  schema: S,
  options?: Options,
): Promise<z.output<S>> {
  return withAuth(() => http(path, { ...options, method }).json(schema) as Promise<z.output<S>>);
}
