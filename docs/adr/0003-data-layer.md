# 0003: ky + zod + TanStack Query; loaders fill the cache

Status: Accepted
Decision: ky (transport, timeouts, retries), zod (runtime contracts, tolerant reader), TanStack Query
(server-state cache, retry:false). clientLoader calls ensureQueryData; components read via
useSuspenseQuery with the SAME queryOptions. Exactly one retry layer (ky).
Consequences: + one source of truth per resource, instant back-navigation, precise invalidation
− two libraries to learn; loaders import the shared queryClient
