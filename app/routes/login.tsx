import { Form, redirect, useNavigation, useSearchParams } from "react-router";
import { z } from "zod";
import { getSessionUser, login, safeRedirect } from "~/features/auth";
import { isApiError } from "~/shared/lib/http/api-error";
import type { Route } from "./+types/login";

export const meta: Route.MetaFunction = () => [{ title: "Sign in · ShopDash" }];

const LoginSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  redirectTo: z.string().optional(),
});

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  // Already signed in (e.g. a bookmarked /login): go straight to the destination
  if (await getSessionUser()) {
    throw redirect(safeRedirect(new URL(request.url).searchParams.get("redirectTo")));
  }
  return null;
}

type ActionResult = {
  fieldErrors?: Partial<Record<"username" | "password" | "redirectTo", string[]>>;
  formError?: string;
};

export async function clientAction({ request }: Route.ClientActionArgs): Promise<ActionResult> {
  const parsed = LoginSchema.safeParse(Object.fromEntries(await request.formData()));
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

  try {
    await login({ username: parsed.data.username, password: parsed.data.password });
  } catch (e) {
    // Deliberately vague: don't reveal whether the username or the password was wrong
    if (isApiError(e) && e.isClientError) return { formError: "Invalid username or password." };
    if (isApiError(e) && (e.kind === "network" || e.kind === "timeout")) return { formError: e.message };
    throw e;
  }
  throw redirect(safeRedirect(parsed.data.redirectTo));
}

const REASONS: Record<string, string> = {
  expired: "Your session expired. Please sign in again.",
  "signed-out": "You were signed out in another tab.",
};

const input = "rounded-md border bg-transparent px-3 py-2 dark:border-zinc-700";

export default function LoginPage({ actionData }: Route.ComponentProps) {
  const [sp] = useSearchParams();
  const submitting = useNavigation().state === "submitting";
  const notice = REASONS[sp.get("reason") ?? ""];
  const err = actionData?.fieldErrors;

  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <Form method="post" replace noValidate className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">Sign in to ShopDash</h1>
        {notice && (
          <p role="status" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
            {notice}
          </p>
        )}
        {actionData?.formError && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
            {actionData.formError}
          </p>
        )}

        <input type="hidden" name="redirectTo" value={sp.get("redirectTo") ?? "/"} />

        <label className="grid gap-1 text-sm">
          Username
          <input
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            aria-invalid={err?.username ? true : undefined}
            aria-describedby={err?.username ? "username-err" : undefined}
            className={input}
          />
          {err?.username && (
            <span id="username-err" className="text-red-700">
              {err.username[0]}
            </span>
          )}
        </label>

        <label className="grid gap-1 text-sm">
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={err?.password ? true : undefined}
            aria-describedby={err?.password ? "password-err" : undefined}
            className={input}
          />
          {err?.password && (
            <span id="password-err" className="text-red-700">
              {err.password[0]}
            </span>
          )}
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-zinc-900 py-2 text-white disabled:opacity-60 dark:bg-white dark:text-zinc-900"
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-xs text-zinc-500">
          Demo: emilys / emilyspass (admin). Mock API also supports sophiab / sophiabpass (moderator) and liamg /
          liamgpass (user).
        </p>
      </Form>
    </main>
  );
}
