import { useQuery } from "@tanstack/react-query";

import { adminApi } from "./client";

export type Category = {
  id: number;
  parent_id: number | null;
  name_ar: string;
  name_en: string;
  slug: string;
  image: string | null;
  size_guide: string;
  position: number;
  product_count: number;
};

export const CATEGORIES_KEY = ["admin", "categories"] as const;

/** Every category: each top-level one followed by its sub-categories. */
export function useCategories() {
  return useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: ({ signal }) => adminApi.get<Category[]>("categories", {}, signal),
  });
}
