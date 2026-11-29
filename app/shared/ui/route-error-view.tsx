import { isRouteErrorResponse, Link, useRevalidator, useRouteError } from "react-router";
import { isApiError } from "~/shared/lib/http/api-error";

function describe(error: unknown) {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return { title: "Not found", body: "This item doesn't exist or was removed.", retry: false };
    }
    if (error.status === 403) {
      const body =
        typeof error.data === "string" && error.data.trim() ? error.data : "You don't have permission to view this.";
      return { title: "No access", body, retry: false };
    }
    return { title: `Error ${error.status}`, body: String(error.data ?? error.statusText), retry: true };
  }
  if (isApiError(error)) {
    switch (error.kind) {
      case "network":
        return { title: "Connection problem", body: error.message, retry: true };
      case "timeout":
        return { title: "Slow response", body: error.message, retry: true };
      case "contract":
        return { title: "Something's off", body: "We've been notified and are looking into it.", retry: true };
      default:
        return { title: "Request failed", body: error.message, retry: !error.isClientError };
    }
  }
  if (import.meta.env.DEV) console.error(error);
  return { title: "Unexpected error", body: "Please try again.", retry: true };
}

/** Rendered by leaf-route ErrorBoundaries so the app shell (header/nav) survives. */
export function RouteErrorView() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const { title, body, retry } = describe(error);
  // Lesson 11: report to Sentry here (except 404s)

  return (
    <section role="alert" className="mx-auto max-w-lg py-16 text-center">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">{body}</p>
      <div className="mt-6 flex justify-center gap-4">
        {retry && (
          <button
            type="button"
            onClick={() => revalidator.revalidate()}
            disabled={revalidator.state === "loading"}
            className="rounded-md bg-zinc-900 px-4 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900"
          >
            {revalidator.state === "loading" ? "Retrying…" : "Try again"}
          </button>
        )}
        <Link to="/" className="px-4 py-2 underline">
          Go to dashboard
        </Link>
      </div>
    </section>
  );
}
