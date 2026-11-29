// The ONLY place that knows how a product change affects the cache. Routes just call these.
import { queryClient } from "~/shared/lib/query-client";
import type { Page } from "~/shared/types/page";
import { type Product, type ProductSummary, toSummary } from "../model";
import type { ProductFormValues } from "./form-schema";
import { createProduct, deleteProduct, updateProduct } from "./products.api";
import { productKeys } from "./queries";

const patchLists = (fn: (page: Page<ProductSummary>) => Page<ProductSummary>) =>
  queryClient.setQueriesData<Page<ProductSummary>>({ queryKey: productKeys.lists() }, (old) => (old ? fn(old) : old));

// Mark lists stale without refetching now: totals/sort order are server-derived and refresh on next visit.
// NOTE: DummyJSON doesn't persist writes, so a list refetch shows the original data again.
const staleLists = () => queryClient.invalidateQueries({ queryKey: productKeys.lists(), refetchType: "none" });

export async function createProductAndCache(input: ProductFormValues): Promise<Product> {
  const product = await createProduct(input);
  queryClient.setQueryData(productKeys.detail(product.id), product); // the redirect target is instant
  await staleLists();
  return product;
}

export async function updateProductAndCache(id: number, patch: Partial<ProductFormValues>): Promise<Product> {
  const updated = await updateProduct(id, patch);
  queryClient.setQueryData(productKeys.detail(id), updated);
  const summary = toSummary(updated);
  patchLists((page) => ({ ...page, items: page.items.map((p) => (p.id === id ? summary : p)) }));
  await staleLists();
  return updated;
}

export async function deleteProductAndCache(id: number): Promise<void> {
  await deleteProduct(id);
  await queryClient.cancelQueries({ queryKey: productKeys.detail(id) });
  queryClient.removeQueries({ queryKey: productKeys.detail(id) });
  patchLists((page) => ({
    ...page,
    items: page.items.filter((p) => p.id !== id),
    total: Math.max(0, page.total - 1),
  }));
  await staleLists();
}
