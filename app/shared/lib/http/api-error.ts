export type ApiErrorKind = "http" | "network" | "timeout" | "contract" | "unknown";

/** The only error type that leaves the data layer (besides AbortError for cancellations). */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | undefined;
  readonly details: unknown;

  constructor(init: { kind: ApiErrorKind; message: string; status?: number; details?: unknown; cause?: unknown }) {
    super(init.message, { cause: init.cause });
    this.name = "ApiError";
    this.kind = init.kind;
    this.status = init.status;
    this.details = init.details;
  }

  get isClientError() {
    return this.status !== undefined && this.status >= 400 && this.status < 500;
  }
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;
