import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminApi } from "./client";
import { DASHBOARD_KEY } from "./dashboard";
import { PRODUCTS_KEY } from "./products";

export type Category = {
  id: number;
  parent_id: number | null;
  name_ar: string;
  name_en: string;
  slug: string;
  image: string | null;
  size_guide: string;
  position: number;
  product_count: number; // filed directly under it
};

export type CategoryInput = { name_ar: string; name_en: string; parent_id: number | null };

/** 409 on delete: what is still filed under it. */
export type CategoryInUse = { detail: string; products: number; subcategories: number };

export const CATEGORIES_KEY = ["admin", "categories"] as const;

/** Every category: each top-level one followed by its sub-categories. */
export function useCategories() {
  return useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: ({ signal }) => adminApi.get<Category[]>("categories", {}, signal),
  });
}

/** Category names show in the products table and the dashboard too. */
function useRefresh() {
  const client = useQueryClient();
  return () => {
    for (const key of [CATEGORIES_KEY, PRODUCTS_KEY, DASHBOARD_KEY]) void client.invalidateQueries({ queryKey: key });
  };
}

export function useSaveCategory() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: CategoryInput }) =>
      id === null ? adminApi.post<Category>("categories", input) : adminApi.put<Category>(`categories/${id}`, input),
    onSuccess: refresh,
  });
}

export function useDeleteCategory() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: number) => adminApi.delete<null>(`categories/${id}`),
    onSuccess: refresh,
  });
}
