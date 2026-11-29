import { useSuspenseQuery } from "@tanstack/react-query";
import { data, href, Link } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { Can, hasPermission, requirePermissionMiddleware, requireUser } from "~/features/auth";
import {
  DeleteProductButton,
  productIdSchema,
  productQueries,
  StockControl,
  updateProductAndCache,
} from "~/features/products";
import { discounted, formatPrice } from "~/shared/lib/format";
import { formErrorMessage } from "~/shared/lib/forms";
import { queryClient } from "~/shared/lib/query-client";
import { notFound, withRouteErrors } from "~/shared/lib/route-errors";
import { RouteErrorView } from "~/shared/ui/route-error-view";
import type { Route } from "./+types/products.$productId";

export const clientMiddleware: Route.ClientMiddlewareFunction[] = [
  requirePermissionMiddleware("products:read", { message: "You don't have permission to view products." }),
];

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const parsed = productIdSchema.safeParse(params.productId);
  if (!parsed.success) notFound("Invalid product id"); // /products/abc → 404, no wasted request

  const product = await withRouteErrors(() =>
    queryClient.ensureQueryData({ ...productQueries.detail(parsed.data), revalidateIfStale: true }),
  );
  return { id: parsed.data, title: product.title };
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: loaderData ? `${loaderData.title} · ShopDash` : "Product · ShopDash" },
];

// One action, several "intents": a discriminated union keeps each one type-safe
const Intent = z.discriminatedUnion("intent", [
  z.object({ intent: z.literal("update-stock"), stock: z.coerce.number().int().min(0) }),
]);

export async function clientAction({ request, params, context }: Route.ClientActionArgs) {
  const user = requireUser(context);
  const id = productIdSchema.parse(params.productId);
  const parsed = Intent.safeParse(Object.fromEntries(await request.formData()));
  if (!parsed.success) return { ok: false as const, error: "Invalid input" };

  try {
    switch (parsed.data.intent) {
      case "update-stock":
        if (!hasPermission(user, "products:update-stock")) {
          const error = "You don't have permission to adjust stock.";
          toast.error(error);
          return data({ ok: false as const, error }, { status: 403 });
        }
        await updateProductAndCache(id, { stock: parsed.data.stock });
        return { ok: true as const };
    }
  } catch (e) {
    // Inline edits must not blow up the page: return the error so the optimistic value reverts
    const error = formErrorMessage(e);
    toast.error(`Stock not updated: ${error}`);
    return { ok: false as const, error };
  }
}

export default function ProductPage({ loaderData }: Route.ComponentProps) {
  const { data: p } = useSuspenseQuery(productQueries.detail(loaderData.id));
  const gallery = p.images.length ? p.images : p.thumbnail ? [p.thumbnail] : [];
  const [hero, ...rest] = gallery;

  return (
    <article className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
      <div>
        {hero ? (
          // Main image: load eagerly with high priority (it's the largest element)
          <img
            src={hero}
            alt={p.title}
            width={600}
            height={600}
            fetchPriority="high"
            className="aspect-square w-full rounded-lg bg-zinc-100 object-contain dark:bg-zinc-800"
          />
        ) : (
          <div className="aspect-square w-full rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        )}
        {rest.length > 0 && (
          <ul className="mt-3 flex gap-2">
            {rest.map((src) => (
              <li key={src}>
                <img src={src} alt="" width={80} height={80} loading="lazy" className="rounded border" />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <Link to="/products" className="text-sm underline">
          ← All products
        </Link>
        <h1 className="mt-2 text-3xl font-semibold">{p.title}</h1>
        <p className="text-zinc-500">
          {p.brand ?? p.category} · ★ {p.rating.toFixed(1)}
        </p>
        <p className="mt-4 text-2xl font-semibold">
          {formatPrice(discounted(p.price, p.discountPercentage))}
          {p.discountPercentage > 0 && (
            <s className="ml-2 text-base font-normal text-zinc-400">{formatPrice(p.price)}</s>
          )}
        </p>
        <p className={p.stock > 0 ? "text-green-700" : "text-red-600"}>
          {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
        </p>
        <p className="mt-6 leading-relaxed">{p.description}</p>

        <Can permission="products:update-stock">
          <div className="mt-6">
            <StockControl productId={p.id} stock={p.stock} />
          </div>
        </Can>
        <Can permission={["products:update", "products:delete"]} match="any">
          <div className="mt-6 flex gap-3">
            <Can permission="products:update">
              <Link
                to={href("/products/:productId/edit", { productId: String(p.id) })}
                className="rounded-md border px-4 py-2 dark:border-zinc-700"
              >
                Edit
              </Link>
            </Can>
            <Can permission="products:delete">
              <DeleteProductButton productId={p.id} title={p.title} />
            </Can>
          </div>
        </Can>
      </div>
    </article>
  );
}

export function ErrorBoundary() {
  return <RouteErrorView />;
}
