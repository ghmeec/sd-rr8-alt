import { href, redirect, useNavigation, useSubmit } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import {
  createProductAndCache,
  isTitleTaken,
  type ProductField,
  ProductForm,
  productFormSchema,
  productQueries,
} from "~/features/products";
import { type FormActionResult, fieldErrorsFromApi, formErrorMessage } from "~/shared/lib/forms";
import { queryClient } from "~/shared/lib/query-client";
import { RouteErrorView } from "~/shared/ui/route-error-view";
import type { Route } from "./+types/products.new";

export const meta: Route.MetaFunction = () => [{ title: "New product · ShopDash" }];

export async function clientLoader() {
  return { categories: await queryClient.ensureQueryData(productQueries.categories()) };
}

export async function clientAction({ request }: Route.ClientActionArgs): Promise<FormActionResult<ProductField>> {
  // Validate again: the action is reachable with ANY payload
  const parsed = productFormSchema.safeParse(await request.json());
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

  let id: number;
  try {
    if (await isTitleTaken(parsed.data.title)) {
      return { fieldErrors: { title: ["A product with this title already exists"] } };
    }
    ({ id } = await createProductAndCache(parsed.data));
  } catch (e) {
    return fieldErrorsFromApi<ProductField>(e) ?? { formError: formErrorMessage(e) };
  }

  toast.success(`“${parsed.data.title}” created`);
  throw redirect(href("/products/:productId", { productId: String(id) })); // outside try: not swallowed
}

export default function NewProductPage({ loaderData, actionData }: Route.ComponentProps) {
  const submit = useSubmit();
  const pending = useNavigation().state !== "idle";

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold">New product</h1>
      <ProductForm
        categories={loaderData.categories}
        defaultValues={{ title: "", description: "", category: "", brand: "", discountPercentage: 0, stock: 0 }}
        submitLabel="Create product"
        pending={pending}
        result={actionData}
        onValid={(values) => submit(values, { method: "post", encType: "application/json" })}
      />
    </div>
  );
}

export function ErrorBoundary() {
  return <RouteErrorView />;
}
