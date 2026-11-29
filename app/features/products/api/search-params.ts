import {
  createParser,
  createSerializer,
  type inferParserType,
  parseAsNumberLiteral,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs";
import { createLoader } from "nuqs/server"; // works in client code too; the name is historical
import { z } from "zod";

export const SORT_OPTIONS = ["featured", "price-asc", "price-desc", "rating-desc", "title-asc"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
export const PAGE_SIZES = [12, 24, 48] as const;
export type PageSize = (typeof PAGE_SIZES)[number];

/** Positive whole number, otherwise null (falls back to the default). Rejects 0, -2, 1.5, "abc". */
const parseAsPage = createParser({
  parse: (v) => {
    const n = Number(v);
    return Number.isInteger(n) && n >= 1 ? n : null;
  },
  serialize: String,
});

/** ONE definition shared by the loader, the components and link builders. */
export const productListParsers = {
  q: parseAsString.withDefault(""),
  category: parseAsString, // null = all categories
  sort: parseAsStringLiteral(SORT_OPTIONS).withDefault("featured"),
  page: parseAsPage.withDefault(1),
  pageSize: parseAsNumberLiteral(PAGE_SIZES).withDefault(12),
};

export type ProductListParams = inferParserType<typeof productListParsers>;

const load = createLoader(productListParsers);

/** Normalize once, so equivalent URLs share one cache entry. */
export function loadProductListParams(request: Request): ProductListParams {
  const p = load(request);
  const q = p.q.trim();
  const searching = q.length >= 2; // one-character searches are ignored
  return {
    ...p,
    q: searching ? q : "",
    category: searching ? null : p.category, // search wins (DummyJSON limitation, ADR-0004)
  };
}

/** Type-safe URL builders for links to filtered views */
export const serializeProductList = createSerializer(productListParsers);
export const productsUrl = (p: Partial<ProductListParams> = {}) => `/products${serializeProductList(p)}`;

export const productIdSchema = z.coerce.number().int().positive();
