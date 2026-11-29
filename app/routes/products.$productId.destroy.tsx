import { redirect } from "react-router";
import { toast } from "sonner";
import { deleteProductAndCache, productIdSchema } from "~/features/products";
import { formErrorMessage } from "~/shared/lib/forms";
import { isApiError } from "~/shared/lib/http/api-error";
import type { Route } from "./+types/products.$productId.destroy";

export async function clientAction({ params }: Route.ClientActionArgs) {
  const id = productIdSchema.parse(params.productId);
  try {
    await deleteProductAndCache(id);
  } catch (e) {
    // Already gone = success: deleting is naturally "do it once"
    if (!(isApiError(e) && e.status === 404)) {
      const message = formErrorMessage(e);
      toast.error(`Couldn't delete: ${message}`);
      return { ok: false as const, error: message }; // stay on the page; no error boundary
    }
  }
  toast.success("Product deleted");
  throw redirect("/products");
}

// GET /products/5/destroy → just show the product
export function clientLoader({ params }: Route.ClientLoaderArgs) {
  throw redirect(`/products/${params.productId}`);
}
