import { href, redirect, useNavigation, useSubmit } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { requirePermission, requirePermissionMiddleware } from "~/features/auth";
import {
  isTitleTaken,
  type ProductField,
  ProductForm,
  type ProductFormValues,
  productFieldNames,
  productFormSchema,
  productIdSchema,
  productQueries,
  updateProductAndCache,
} from "~/features/products";
import { type FormActionResult, fieldErrorsFromApi, formErrorMessage } from "~/shared/lib/forms";
import { queryClient } from "~/shared/lib/query-client";
import { notFound, withRouteErrors } from "~/shared/lib/route-errors";
import { RouteErrorView } from "~/shared/ui/route-error-view";
import type { Route } from "./+types/products.$productId.edit";

const EditPayload = z.object({ values: productFormSchema, changed: z.array(productFieldNames) });

export const clientMiddleware: Route.ClientMiddlewareFunction[] = [
  requirePermissionMiddleware("products:update", { message: "You don't have permission to edit products." }),
];

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const id = productIdSchema.safeParse(params.productId);
  if (!id.success) notFound();
  const [product, categories] = await Promise.all([
    withRouteErrors(() => queryClient.ensureQueryData(productQueries.detail(id.data))),
    queryClient.ensureQueryData(productQueries.categories()),
  ]);
  // A snapshot on purpose: a background refetch must not reset a form someone is typing in
  return { product, categories };
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: `Edit ${loaderData?.product.title ?? "product"} · ShopDash` },
];

export async function clientAction({
  request,
  params,
  context,
}: Route.ClientActionArgs): Promise<FormActionResult<ProductField>> {
  requirePermission(context, "products:update", { message: "You don't have permission to edit products." });
  const id = productIdSchema.parse(params.productId);
  const parsed = EditPayload.safeParse(await request.json());
  if (!parsed.success) return { formError: "Invalid submission." };

  const { values, changed } = parsed.data;
  const detail = href("/products/:productId", { productId: String(id) });
  if (changed.length === 0) throw redirect(detail); // nothing to save → no request

  // Send ONLY changed fields so we don't overwrite someone else's concurrent edits
  const patch = Object.fromEntries(changed.map((k) => [k, values[k]])) as Partial<ProductFormValues>;
  try {
    if (patch.title && (await isTitleTaken(patch.title, id))) {
      return { fieldErrors: { title: ["A product with this title already exists"] } };
    }
    await updateProductAndCache(id, patch);
  } catch (e) {
    return fieldErrorsFromApi<ProductField>(e) ?? { formError: formErrorMessage(e) };
  }

  toast.success("Changes saved");
  throw redirect(detail);
}

export default function EditProductPage({ loaderData, actionData }: Route.ComponentProps) {
  const { product: p, categories } = loaderData;
  const submit = useSubmit();
  const pending = useNavigation().state !== "idle";

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold">Edit “{p.title}”</h1>
      <ProductForm
        categories={categories}
        defaultValues={{
          title: p.title,
          description: p.description,
          category: p.category,
          brand: p.brand ?? "",
          price: p.price,
          discountPercentage: p.discountPercentage,
          stock: p.stock,
        }}
        submitLabel="Save changes"
        pending={pending}
        result={actionData}
        onValid={(values, changed) => submit({ values, changed }, { method: "post", encType: "application/json" })}
      />
    </div>
  );
}

export function ErrorBoundary() {
  return <RouteErrorView />;
}
