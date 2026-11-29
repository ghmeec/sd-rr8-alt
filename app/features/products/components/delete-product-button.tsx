import { useState } from "react";
import { href, useFetcher } from "react-router";
import { ConfirmDialog } from "~/shared/ui/confirm-dialog";

export function DeleteProductButton({ productId, title }: { productId: number; title: string }) {
  const [open, setOpen] = useState(false);
  // A fetcher (not a navigation): on failure the user stays on the page; on success the action redirects
  const fetcher = useFetcher<{ ok: false; error: string }>();
  const pending = fetcher.state !== "idle";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md border border-red-300 px-4 py-2 text-red-700 dark:text-red-400"
      >
        Delete
      </button>
      <ConfirmDialog
        open={open || pending}
        title={`Delete “${title}”?`}
        description="This can't be undone."
        confirmLabel="Delete"
        tone="danger"
        pending={pending}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          fetcher.submit(null, {
            method: "post",
            action: href("/products/:productId/destroy", { productId: String(productId) }),
          });
        }}
      />
    </>
  );
}
