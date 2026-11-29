import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { href, Link, redirect, useLocation, useNavigation } from "react-router";
import { toast } from "sonner";
import { Can, requirePermissionMiddleware } from "~/features/auth";
import {
  ActiveFilters,
  loadProductListParams,
  ProductFilters,
  ProductGrid,
  ProductSearch,
  productQueries,
  serializeProductList,
} from "~/features/products";
import { queryClient } from "~/shared/lib/query-client";
import { Pagination } from "~/shared/ui/pagination";
import { RouteErrorView } from "~/shared/ui/route-error-view";
import type { Route } from "./+types/products._index";

export const clientMiddleware: Route.ClientMiddlewareFunction[] = [
  requirePermissionMiddleware("products:read", { message: "You don't have permission to view products." }),
];

export const meta: Route.MetaFunction = ({ loaderData }) => {
  const q = loaderData?.params.q;
  return [{ title: q ? `“${q}” · Products · ShopDash` : "Products · ShopDash" }];
};

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const params = loadProductListParams(request);
  const url = new URL(request.url);

  // Parallel, not sequential: avoid a request waterfall
  const [categories, page] = await Promise.all([
    queryClient.ensureQueryData(productQueries.categories()),
    // Cached+fresh → instant. Cached+stale → instant + background refresh. Missing → fetch.
    queryClient.ensureQueryData({ ...productQueries.list(params), revalidateIfStale: true }),
  ]);

  // Unknown category from an old/shared link: drop it
  if (params.category && !categories.some((c) => c.slug === params.category)) {
    throw redirect(url.pathname + serializeProductList(url.search, { category: null, page: null }));
  }
  // Page beyond the end (catalog shrank, hand-edited URL)
  if (params.page > page.pageCount) {
    throw redirect(url.pathname + serializeProductList(url.search, { page: page.pageCount }));
  }
  return { params };
}

export default function ProductsPage({ loaderData }: Route.ComponentProps) {
  const { params } = loaderData; // COMMITTED params = what's on screen (controls use live nuqs state)
  const { data } = useSuspenseQuery(productQueries.list(params));
  const { data: categories } = useSuspenseQuery(productQueries.categories());
  const qc = useQueryClient();
  const location = useLocation();
  const navigation = useNavigation();
  const loadingThisRoute = navigation.state === "loading" && navigation.location.pathname === location.pathname;

  // When idle, quietly prefetch the next page so "Next" is instant
  useEffect(() => {
    if (data.page < data.pageCount) {
      void qc.prefetchQuery(productQueries.list({ ...params, page: data.page + 1 }));
    }
  }, [qc, params, data.page, data.pageCount]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-2xl font-semibold">Products</h1>
        <div className="flex items-center gap-4">
          <button type="button" onClick={copyLink} className="text-sm underline">
            Copy link to this view
          </button>
          <Can permission="products:create">
            <Link
              to={href("/products/new")}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-zinc-900"
            >
              New product
            </Link>
          </Can>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
        <ProductSearch />
        <ProductFilters categories={categories} />
      </div>
      <ActiveFilters categories={categories} />

      <p aria-live="polite" className="text-sm text-zinc-500">
        {data.total === 0 ? "No results" : `${data.total} result${data.total === 1 ? "" : "s"}`}
      </p>

      {data.total === 0 ? (
        <EmptyState query={params.q} />
      ) : (
        <ProductGrid products={data.items} busy={loadingThisRoute} />
      )}

      <Pagination
        page={data.page}
        pageCount={data.pageCount}
        hrefFor={(p) => serializeProductList(location.search, { page: p })}
      />
    </div>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="rounded-lg border border-dashed py-16 text-center dark:border-zinc-700">
      <p className="font-medium">{query ? `Nothing matches “${query}”` : "No products in this view"}</p>
      <p className="mt-1 text-sm text-zinc-500">Try a different spelling, or clear the filters.</p>
      <Link to="/products" className="mt-4 inline-block text-sm underline">
        Clear all filters
      </Link>
    </div>
  );
}

export function ErrorBoundary() {
  return <RouteErrorView />;
}
