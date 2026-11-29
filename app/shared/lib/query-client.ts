import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // fresh for 30s: no refetch on revisit
      gcTime: 5 * 60_000, // unused data dropped after 5 min
      retry: false, // ky owns transport retries (ADR-0003)
      refetchOnWindowFocus: true,
    },
  },
});
