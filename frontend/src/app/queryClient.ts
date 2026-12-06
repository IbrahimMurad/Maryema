import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { SESSION_KEY } from "../admin/api/auth";
import { ApiError } from "../api/client";

/** An admin request answered 401: the session ended, so show the sign-in page. */
function signOutOn401(error: Error, key: readonly unknown[] | undefined) {
  if (error instanceof ApiError && error.status === 401 && key?.[0] === "admin") {
    queryClient.setQueryData(SESSION_KEY, { user: null });
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: (error, query) => signOutOn401(error, query.queryKey) }),
  mutationCache: new MutationCache({ onError: (error) => signOutOn401(error, ["admin"]) }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      // Try once more after a network or server error; a 4xx won't change.
      retry: (failures, error) => failures < 1 && !(error instanceof ApiError && error.status < 500),
    },
  },
});
