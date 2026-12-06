import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminApi } from "./client";

export type Owner = { email: string; name: string };
export type Session = { user: Owner | null };

/** Every admin query key starts with "admin"; a 401 on any of them signs out. */
export const SESSION_KEY = ["admin", "session"] as const;

export function useSession() {
  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: ({ signal }) => adminApi.get<Session>("auth/session", {}, signal),
    staleTime: Infinity,
  });
}

export type LoginInput = { email: string; password: string; remember: boolean };

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => adminApi.post<Session>("auth/login", input),
    onSuccess: (session) => client.setQueryData(SESSION_KEY, session),
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => adminApi.post<null>("auth/logout"),
    onSuccess: () => {
      // The session first: the layout watching it sends the owner to sign in.
      // Removing it instead would leave that observer on a query nobody updates.
      client.setQueryData(SESSION_KEY, { user: null });
      client.removeQueries({ queryKey: ["admin"], predicate: (query) => query.queryKey[1] !== "session" });
    },
  });
}
