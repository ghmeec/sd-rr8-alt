import { useQueryStates } from "nuqs";
import { PAGE_SIZES, type PageSize, productListParsers, SORT_OPTIONS, type SortOption } from "../api/search-params";
import type { Category } from "../model";

const SORT_LABELS: Record<SortOption, string> = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  "rating-desc": "Top rated",
  "title-asc": "Name A–Z",
};

const field = "rounded-md border bg-transparent px-3 py-2 text-sm dark:border-zinc-700";

export function ProductFilters({ categories }: { categories: Category[] }) {
  const [params, setParams] = useQueryStates(productListParsers, { shallow: false, history: "push" });
  const searching = params.q.trim().length >= 2;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-sm">
        Category
        <select
          className={field}
          value={params.category ?? ""}
          disabled={searching}
          aria-describedby={searching ? "category-hint" : undefined}
          onChange={(e) => setParams({ category: e.target.value || null, page: null })}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        {searching && (
          <span id="category-hint" className="text-xs text-zinc-500">
            Searching across all categories
          </span>
        )}
      </label>

      <label className="grid gap-1 text-sm">
        Sort by
        <select
          className={field}
          value={params.sort}
          onChange={(e) => setParams({ sort: e.target.value as SortOption, page: null })}
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {SORT_LABELS[s]}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-sm">
        Per page
        <select
          className={field}
          value={params.pageSize}
          onChange={(e) => setParams({ pageSize: Number(e.target.value) as PageSize, page: null })}
        >
          {PAGE_SIZES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
