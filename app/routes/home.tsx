import { Link } from "react-router";
import { hasPermission, type Permission, ROLE_META, requireUser, useCurrentUser } from "~/features/auth";
import { productsUrl } from "~/features/products";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "Dashboard · ShopDash" },
  { name: "description", content: "ShopDash admin dashboard" },
];

export function clientLoader({ context }: Route.ClientLoaderArgs) {
  // Typed user from router context, set by the layout's middleware: no extra request
  const user = requireUser(context);
  return { firstName: user.name.split(" ")[0], role: user.role };
}

// Type-safe deep links into filtered product views (Lesson 3)
const shortcuts: readonly { label: string; to: string; permission?: Permission }[] = [
  { label: "Top rated", to: productsUrl({ sort: "rating-desc" }), permission: "products:read" },
  { label: "Cheapest first", to: productsUrl({ sort: "price-asc" }), permission: "products:read" },
  { label: "Smartphones", to: productsUrl({ category: "smartphones" }), permission: "products:read" },
  { label: "Add a product", to: "/products/new", permission: "products:create" },
  { label: "Access control", to: "/access", permission: "access:read" },
];

export default function Home({ loaderData }: Route.ComponentProps) {
  const user = useCurrentUser();
  const visibleShortcuts = shortcuts.filter((s) => !s.permission || hasPermission(user, s.permission));

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-semibold">Welcome back, {loaderData.firstName}</h1>
      <p className="mt-1 text-sm text-zinc-500">
        {ROLE_META[loaderData.role].label} role · {ROLE_META[loaderData.role].description}
      </p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleShortcuts.map((s) => (
          <li key={s.label}>
            <Link
              to={s.to}
              prefetch="intent"
              className="block rounded-lg border p-5 font-medium hover:shadow-sm dark:border-zinc-800"
            >
              {s.label} →
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
