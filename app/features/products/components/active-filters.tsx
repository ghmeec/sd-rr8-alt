import { useQueryStates } from "nuqs";
import { productListParsers } from "../api/search-params";
import type { Category } from "../model";

type Chip = { key: string; label: string; clear: () => void };

export function ActiveFilters({ categories }: { categories: Category[] }) {
  const [p, setParams] = useQueryStates(productListParsers, { shallow: false, history: "push" });

  const chips: Chip[] = [];
  if (p.q) chips.push({ key: "q", label: `“${p.q}”`, clear: () => setParams({ q: null, page: null }) });
  if (p.category) {
    chips.push({
      key: "category",
      label: categories.find((c) => c.slug === p.category)?.name ?? p.category,
      clear: () => setParams({ category: null, page: null }),
    });
  }
  if (chips.length === 0) return null;

  return (
    <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <li key={c.key}>
          <button
            type="button"
            onClick={c.clear}
            className="rounded-full bg-zinc-100 px-3 py-1 text-sm dark:bg-zinc-800"
          >
            {c.label} <span aria-hidden>×</span>
            <span className="sr-only">Remove filter</span>
          </button>
        </li>
      ))}
      <li>
        {/* null clears every key nuqs manages; unrelated params (utm_*) survive */}
        <button type="button" onClick={() => setParams(null)} className="text-sm underline">
          Clear all
        </button>
      </li>
    </ul>
  );
}
