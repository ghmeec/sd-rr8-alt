import { QueryClientProvider } from "@tanstack/react-query";
import { NuqsAdapter } from "nuqs/adapters/react-router/v8";
import { lazy, Suspense } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { Toaster } from "sonner";
import { installAuth } from "~/features/auth";
import { env } from "~/shared/config/env";
import { queryClient } from "~/shared/lib/query-client";
import type { Route } from "./+types/root";
import "./app.css";

// Plugs token handling into the shared HTTP client. Only stores function references:
// safe during the build-time pre-render.
installAuth();

// DEV is a build-time constant, so this branch is removed from production bundles
const QueryDevtools = import.meta.env.DEV
  ? lazy(() => import("@tanstack/react-query-devtools").then((m) => ({ default: m.ReactQueryDevtools })))
  : () => null;

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "preconnect", href: new URL(env.VITE_API_URL).origin }, // warm up the API connection
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-dvh bg-white text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        {children}
        <noscript>ShopDash requires JavaScript to run.</noscript>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>
        <Outlet />
      </NuqsAdapter>
      <Toaster richColors closeButton position="top-right" />
      <Suspense>
        <QueryDevtools />
      </Suspense>
    </QueryClientProvider>
  );
}

/** The first paint: this markup is baked into build/client/index.html */
export function HydrateFallback() {
  return (
    <div role="status" aria-live="polite" className="grid min-h-dvh place-items-center">
      <div className="flex flex-col items-center gap-3">
        <div className="size-8 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
        <span className="text-sm text-zinc-500">Loading ShopDash…</span>
      </div>
    </div>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Something went wrong";
  let detail = "An unexpected error occurred. Please try again.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "Page not found" : `Error ${error.status}`;
    detail = error.status === 404 ? "The page you're looking for doesn't exist." : error.statusText || detail;
  } else if (import.meta.env.DEV && error instanceof Error) {
    detail = error.message;
    stack = error.stack;
  }
  // Lesson 11: report to Sentry here

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-zinc-600">{detail}</p>
      {/* Plain <a>: if the router itself is broken, a full reload is the safest exit */}
      <a href="/" className="mt-6 inline-block underline">
        Go home
      </a>
      {stack && <pre className="mt-6 overflow-auto text-xs">{stack}</pre>}
    </main>
  );
}
