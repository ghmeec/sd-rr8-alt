import { debounce, useQueryStates } from "nuqs";
import { useTransition } from "react";
import { productListParsers } from "../api/search-params";

export function ProductSearch() {
  const [isPending, startTransition] = useTransition();
  const [{ q }, setParams] = useQueryStates(productListParsers, { shallow: false, startTransition });

  const update = (value: string) =>
    setParams(
      { q: value || null, category: null, page: null }, // reset dependent filters
      value
        ? { limitUrlUpdates: debounce(300), history: "replace" } // no Back-button spam while typing
        : { history: "replace" }, // clearing applies immediately
    );

  return (
    // <search> is the native landmark element for search UI (replaces role="search")
    <search>
      <form onSubmit={(e) => e.preventDefault()} className="relative">
        <label htmlFor="product-search" className="sr-only">
          Search products
        </label>
        <input
          id="product-search"
          type="search"
          value={q} // state updates instantly; only the URL write (and loader) is debounced
          onChange={(e) => update(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") update("");
          }}
          placeholder="Search products…"
          autoComplete="off"
          enterKeyHint="search"
          className="w-full rounded-md border bg-transparent px-3 py-2 pr-9 dark:border-zinc-700"
        />
        {isPending && (
          <span
            aria-hidden
            className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900"
          />
        )}
      </form>
    </search>
  );
}
