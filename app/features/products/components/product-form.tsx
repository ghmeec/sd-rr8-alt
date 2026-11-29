import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { type DefaultValues, useForm } from "react-hook-form";
import { useUnsavedChangesGuard } from "~/shared/hooks/use-unsaved-changes-guard";
import type { FormActionResult } from "~/shared/lib/forms";
import { ConfirmDialog } from "~/shared/ui/confirm-dialog";
import { Field, fieldA11y, inputClass } from "~/shared/ui/field";
import { type ProductField, type ProductFormValues, productFormSchema } from "../api/form-schema";
import type { Category } from "../model";

type Props = {
  defaultValues: DefaultValues<ProductFormValues>;
  categories: Category[];
  submitLabel: string;
  pending: boolean;
  result?: FormActionResult<ProductField> | undefined;
  onValid: (values: ProductFormValues, changed: ProductField[]) => void;
};

export function ProductForm({ defaultValues, categories, submitLabel, pending, result, onValid }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, dirtyFields },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
    mode: "onTouched", // validate after leaving a field, then on every change
  });

  // Server-side errors (async checks, 422s) appear next to the right field; focus the first one
  useEffect(() => {
    let first = true;
    for (const [name, msgs] of Object.entries(result?.fieldErrors ?? {})) {
      const message = (msgs as string[] | undefined)?.[0];
      if (message) {
        setError(name as ProductField, { type: "server", message }, { shouldFocus: first });
        first = false;
      }
    }
  }, [result, setError]);

  const blocker = useUnsavedChangesGuard(isDirty && !pending);

  const submit = handleSubmit((values) => {
    if (pending) return; // guard against double submit
    onValid(values, Object.keys(dirtyFields) as ProductField[]);
  });

  const err = (k: ProductField) => errors[k]?.message;

  return (
    <>
      <form onSubmit={submit} noValidate aria-busy={pending} className="grid max-w-2xl gap-5">
        {result?.formError && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
            {result.formError}
          </p>
        )}

        <Field id="title" label="Title" error={err("title")}>
          <input {...register("title")} {...fieldA11y("title", err("title"))} className={inputClass} />
        </Field>

        <Field id="description" label="Description" error={err("description")}>
          <textarea
            rows={5}
            {...register("description")}
            {...fieldA11y("description", err("description"))}
            className={inputClass}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="category" label="Category" error={err("category")}>
            <select {...register("category")} {...fieldA11y("category", err("category"))} className={inputClass}>
              <option value="">Select…</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="brand" label="Brand" hint="Optional" error={err("brand")}>
            <input {...register("brand")} {...fieldA11y("brand", err("brand"))} className={inputClass} />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field id="price" label="Price (USD)" error={err("price")}>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              {...register("price", { valueAsNumber: true })}
              {...fieldA11y("price", err("price"))}
              className={inputClass}
            />
          </Field>
          <Field id="discountPercentage" label="Discount %" error={err("discountPercentage")}>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              max="90"
              {...register("discountPercentage", { valueAsNumber: true })}
              {...fieldA11y("discountPercentage", err("discountPercentage"))}
              className={inputClass}
            />
          </Field>
          <Field id="stock" label="Stock" error={err("stock")}>
            <input
              type="number"
              inputMode="numeric"
              step="1"
              min="0"
              {...register("stock", { valueAsNumber: true })}
              {...fieldA11y("stock", err("stock"))}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-zinc-900 px-5 py-2 text-white disabled:opacity-60 dark:bg-white dark:text-zinc-900"
          >
            {pending ? "Saving…" : submitLabel}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={blocker.state === "blocked"}
        title="Discard unsaved changes?"
        description="You have edits that haven't been saved."
        confirmLabel="Discard"
        tone="danger"
        onConfirm={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      />
    </>
  );
}
