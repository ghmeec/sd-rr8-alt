import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

/** Validated at startup: a bad or missing value fails loudly instead of shipping a broken build. */
export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_API_URL: z.url(),
    VITE_APP_ENV: z.enum(["development", "staging", "production"]),
    VITE_SENTRY_DSN: z.string().optional(),
  },
  runtimeEnv: import.meta.env,
  emptyStringAsUndefined: true,
});
