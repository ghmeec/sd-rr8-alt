import { isApiError } from "./http/api-error";

export type FormActionResult<F extends string = string> = {
  fieldErrors?: Partial<Record<F, string[]>>;
  formError?: string;
};

/** Many real APIs answer 422 with { errors: { field: ["msg"] } }. Map that onto form fields. */
export function fieldErrorsFromApi<F extends string>(e: unknown): FormActionResult<F> | null {
  if (!isApiError(e) || e.status !== 422) return null;
  const errors = (e.details as { errors?: Record<string, string[]> } | undefined)?.errors;
  return errors ? { fieldErrors: errors as Partial<Record<F, string[]>> } : { formError: e.message };
}

export function formErrorMessage(e: unknown): string {
  if (isApiError(e)) return e.kind === "http" && e.isClientError ? e.message : `${e.message} Please try again.`;
  return "Something went wrong. Please try again.";
}
