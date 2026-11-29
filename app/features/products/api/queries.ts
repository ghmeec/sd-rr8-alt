import { queryOptions } from "@tanstack/react-query";
import { fetchCategories, fetchProduct, fetchProducts } from "./products.api";
import type { ProductListParams } from "./search-params";

// Hierarchical keys: invalidating ["products"] refreshes every list and detail
export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (p: ProductListParams) => [...productKeys.lists(), p] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
  categories: () => [...productKeys.all, "categories"] as const,
};

export const productQueries = {
  list: (p: ProductListParams) =>
    queryOptions({
      queryKey: productKeys.list(p),
      queryFn: ({ signal }) => fetchProducts(p, signal),
      staleTime: 60_000,
    }),
  detail: (id: number) =>
    queryOptions({
      queryKey: productKeys.detail(id),
      queryFn: ({ signal }) => fetchProduct(id, signal),
      staleTime: 5 * 60_000,
    }),
  categories: () =>
    queryOptions({
      queryKey: productKeys.categories(),
      queryFn: ({ signal }) => fetchCategories(signal),
      staleTime: 60 * 60_000,
      gcTime: Number.POSITIVE_INFINITY,
    }),
};
