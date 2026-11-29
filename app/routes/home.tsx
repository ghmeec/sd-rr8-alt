import { Link } from "react-router";
import { requireUser } from "~/features/auth";
import { productsUrl } from "~/features/products";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "Dashboard · ShopDash" },
  { name: "description", content: "ShopDash admin dashboard" },
];

export function clientLoader({ context }: Route.ClientLoaderArgs) {
  // Typed user from router context, set by the layout's middleware: no extra request
  return { firstName: requireUser(context).name.split(" ")[0] };
}

// Type-safe deep links into filtered product views (Lesson 3)
const shortcuts = [
  { label: "Top rated", to: productsUrl({ sort: "rating-desc" }) },
  { label: "Cheapest first", to: productsUrl({ sort: "price-asc" }) },
  { label: "Smartphones", to: productsUrl({ category: "smartphones" }) },
  { label: "Add a product", to: "/products/new" },
];

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-semibold">Welcome back, {loaderData.firstName}</h1>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shortcuts.map((s) => (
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
