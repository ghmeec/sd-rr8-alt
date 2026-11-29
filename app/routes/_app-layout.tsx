import { useSuspenseQuery } from "@tanstack/react-query";
import { Form, NavLink, Outlet, redirect } from "react-router";
import {
  authQueries,
  Can,
  getSessionUser,
  loginPath,
  ROLE_META,
  userContext,
  useSessionWatcher,
} from "~/features/auth";
import { NavigationProgress } from "~/shared/ui/navigation-progress";
import type { Route } from "./+types/_app-layout";

// The gate: runs before ANY loader/action in this subtree, on every client navigation and fetcher call
export const clientMiddleware: Route.ClientMiddlewareFunction[] = [
  async ({ request, context }) => {
    const user = await getSessionUser();
    if (!user) throw redirect(loginPath(request));
    context.set(userContext, user);
    // next() is called automatically
  },
];

const link = ({ isActive }: { isActive: boolean }) =>
  isActive ? "font-medium" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100";

export default function AppLayout() {
  useSessionWatcher();
  const { data: user } = useSuspenseQuery(authQueries.me()); // already cached by the middleware

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr]">
      <NavigationProgress />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-2">
        Skip to content
      </a>
      <header className="flex h-14 items-center gap-6 border-b px-6 dark:border-zinc-800">
        <span className="font-semibold">ShopDash</span>
        <nav aria-label="Main" className="flex gap-4">
          <NavLink to="/" end className={link}>
            Dashboard
          </NavLink>
          <Can permission="products:read">
            <NavLink to="/products" className={link}>
              Products
            </NavLink>
          </Can>
          <Can permission="access:read">
            <NavLink to="/access" className={link}>
              Access
            </NavLink>
          </Can>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {user.avatarUrl && <img src={user.avatarUrl} alt="" width={28} height={28} className="rounded-full" />}
          <span className="text-sm">
            {user.name}{" "}
            <span
              title={ROLE_META[user.role].description}
              className="rounded-full border px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
            >
              {ROLE_META[user.role].label}
            </span>
          </span>
          {/* POST form, never a link: prefetch on a GET /logout would sign people out on hover */}
          <Form method="post" action="/logout">
            <button type="submit" className="text-sm underline">
              Sign out
            </button>
          </Form>
        </div>
      </header>
      <main id="main" className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
