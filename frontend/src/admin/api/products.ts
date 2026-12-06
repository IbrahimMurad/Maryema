import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminApi } from "./client";
import { DASHBOARD_KEY } from "./dashboard";
import type { ProductRef, Status } from "./types";

export type ProductRow = ProductRef & {
  category: { id: number; name: string; parent: string | null } | null; // a draft may have none
  price: number;
  sale_price: number | null;
  variant_count: number;
  color_count: number;
  size_count: number;
  stock_total: number;
  out_count: number;
};

export type ProductList = {
  items: ProductRow[];
  counts: Record<Status | "all", number>;
  shop_total: number;
  shop_published: number;
};

export type ListFilters = { q: string; category: number | null; status: Status | null };

export const PRODUCTS_KEY = ["admin", "products"] as const;

export function useProductList(filters: ListFilters) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, "list", filters],
    queryFn: ({ signal }) =>
      adminApi.get<ProductList>(
        "products",
        { q: filters.q, category: filters.category ?? "", status: filters.status ?? "" },
        signal,
      ),
    placeholderData: keepPreviousData,
  });
}

export type StatusResult = { done: number[]; skipped: number[] };

/** Publish, draft or archive; publishing skips products that aren't ready. */
export function useSetStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { ids: number[]; status: Status }) => adminApi.post<StatusResult>("products/status", input),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: PRODUCTS_KEY });
      void client.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}
