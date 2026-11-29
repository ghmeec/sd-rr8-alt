import type { ReactNode } from "react";

/** Accessibility props for a control inside <Field>. */
export const fieldA11y = (id: string, error?: string) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1 text-sm">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <span className="text-zinc-500">{hint}</span>}
      {error && (
        <span id={`${id}-error`} role="alert" className="text-red-700 dark:text-red-400">
          {error}
        </span>
      )}
    </div>
  );
}

export const inputClass =
  "rounded-md border bg-transparent px-3 py-2 aria-[invalid=true]:border-red-600 dark:border-zinc-700";
