import { href, useFetcher } from "react-router";

export function StockControl({ productId, stock }: { productId: number; stock: number }) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>({ key: `stock-${productId}` });

  // Optimistic: while a submission is in flight, show what we SENT. On success the real data
  // replaces it; on failure the old value returns by itself. No rollback code.
  const pendingStock = fetcher.formData?.get("stock");
  const shown = pendingStock != null ? Number(pendingStock) : stock;
  const btn = "size-8 rounded-md border disabled:opacity-40 dark:border-zinc-700";

  return (
    <fetcher.Form
      method="post"
      action={href("/products/:productId", { productId: String(productId) })}
      className="flex items-center gap-2"
    >
      <input type="hidden" name="intent" value="update-stock" />
      <span className="text-sm text-zinc-500">Stock</span>
      {/* Absolute values, not deltas: rapid clicks cancel earlier requests and the last value wins */}
      <button
        type="submit"
        name="stock"
        value={shown - 1}
        disabled={shown <= 0}
        aria-label="Decrease stock"
        className={btn}
      >
        −
      </button>
      <output aria-live="polite" className="min-w-10 text-center tabular-nums">
        {shown}
      </output>
      <button type="submit" name="stock" value={shown + 1} aria-label="Increase stock" className={btn}>
        +
      </button>
      {fetcher.state !== "idle" && <span className="text-xs text-zinc-500">Saving…</span>}
    </fetcher.Form>
  );
}
