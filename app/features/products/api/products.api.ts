import { z } from "zod";
import { apiGet, apiSend } from "~/shared/lib/http/client";
import type { Page } from "~/shared/types/page";
import type { Category, Product, ProductSummary } from "../model";
import { CategoryListDto, ProductDto, ProductListDto, type ProductSummaryDto } from "./dto";
import type { ProductFormValues } from "./form-schema";
import type { ProductListParams, SortOption } from "./search-params";

// Ask the API only for fields the grid renders (smaller payloads)
const LIST_FIELDS = "title,category,brand,price,discountPercentage,rating,stock,thumbnail";

const toSummary = (d: z.output<typeof ProductSummaryDto>): ProductSummary => ({
  id: d.id,
  title: d.title,
  category: d.category,
  brand: d.brand ?? null,
  price: d.price,
  discountPercentage: d.discountPercentage,
  rating: d.rating,
  stock: d.stock,
  thumbnail: d.thumbnail,
});

export const toProduct = (d: z.output<typeof ProductDto>): Product => ({
  ...toSummary(d),
  description: d.description,
  images: d.images,
});

// Human-friendly URL values → backend params. Adding a SortOption without mapping it fails to compile.
const SORT_MAP = {
  featured: null,
  "price-asc": { sortBy: "price", order: "asc" },
  "price-desc": { sortBy: "price", order: "desc" },
  "rating-desc": { sortBy: "rating", order: "desc" },
  "title-asc": { sortBy: "title", order: "asc" },
} as const satisfies Record<SortOption, { sortBy: string; order: "asc" | "desc" } | null>;

function endpointFor(p: ProductListParams): { path: string; extra: Record<string, string> } {
  if (p.q) return { path: "products/search", extra: { q: p.q } };
  if (p.category) return { path: `products/category/${encodeURIComponent(p.category)}`, extra: {} };
  return { path: "products", extra: {} };
}

export async function fetchProducts(p: ProductListParams, signal: AbortSignal): Promise<Page<ProductSummary>> {
  const { path, extra } = endpointFor(p);
  const sort = SORT_MAP[p.sort];
  const dto = await apiGet(path, ProductListDto, {
    searchParams: {
      ...extra,
      ...(sort ?? {}),
      limit: p.pageSize,
      skip: (p.page - 1) * p.pageSize,
      select: LIST_FIELDS,
    },
    signal,
  });
  return {
    items: dto.products.map(toSummary),
    total: dto.total,
    page: p.page,
    pageSize: p.pageSize,
    pageCount: Math.max(1, Math.ceil(dto.total / p.pageSize)),
  };
}

export async function fetchProduct(id: number, signal: AbortSignal): Promise<Product> {
  return toProduct(await apiGet(`products/${id}`, ProductDto, { signal }));
}

export async function fetchCategories(signal: AbortSignal): Promise<Category[]> {
  const list = await apiGet("products/categories", CategoryListDto, { signal });
  return list.map(({ slug, name }) => ({ slug, name }));
}

// ---------- mutations ----------

const toPayload = (v: Partial<ProductFormValues>) => ({
  ...v,
  ...(v.brand !== undefined && { brand: v.brand || undefined }), // "" means no brand
});

export async function createProduct(input: ProductFormValues): Promise<Product> {
  // DummyJSON echoes what we sent plus an id. A good API returns 201 + the full resource.
  const { id } = await apiSend("post", "products/add", z.object({ id: z.number() }), { json: toPayload(input) });
  return { id, ...input, brand: input.brand || null, rating: 0, thumbnail: "", images: [] };
}

export async function updateProduct(id: number, patch: Partial<ProductFormValues>): Promise<Product> {
  return toProduct(await apiSend("patch", `products/${id}`, ProductDto, { json: toPayload(patch) }));
}

export async function deleteProduct(id: number): Promise<void> {
  await apiSend("delete", `products/${id}`, z.object({ id: z.number() }));
}

/** A check only the server can answer: is this title already used? */
export async function isTitleTaken(title: string, exceptId?: number): Promise<boolean> {
  const res = await apiGet(
    "products/search",
    z.object({ products: z.array(z.object({ id: z.number(), title: z.string() })) }),
    { searchParams: { q: title, select: "title", limit: 10 } },
  );
  const t = title.trim().toLowerCase();
  return res.products.some((p) => p.id !== exceptId && p.title.trim().toLowerCase() === t);
}
