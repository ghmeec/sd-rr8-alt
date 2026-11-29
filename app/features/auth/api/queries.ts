import { queryOptions } from "@tanstack/react-query";
import { fetchMe } from "./auth.api";

export const authKeys = { me: ["auth", "me"] as const };

export const authQueries = {
  me: () =>
    queryOptions({
      queryKey: authKeys.me,
      queryFn: ({ signal }) => fetchMe(signal),
      staleTime: 5 * 60_000,
    }),
};
