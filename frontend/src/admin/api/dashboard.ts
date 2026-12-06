import { useQuery } from "@tanstack/react-query";

import { adminApi } from "./client";
import type { ProductRef } from "./types";

export type PublishGap = "name_en" | "category" | "price" | "images" | "colors" | "sizes";

export type Attention = {
  product: ProductRef;
  kind: "draft" | "sold_out" | "low";
  missing: PublishGap[];
  sizes_out: string[];
  pieces_out: { color: string; size: string }[];
  pieces_left: number;
};

export type Dashboard = {
  stats: { published: number; drafts: number; pieces_out: number; categories: number; top_categories: number };
  active_products: number;
  attention: Attention[];
  attention_count: number;
  recent: (ProductRef & { updated_at: string })[];
};

/** Any change to the catalog should invalidate this key. */
export const DASHBOARD_KEY = ["admin", "dashboard"] as const;

export function useDashboard() {
  return useQuery({
    queryKey: DASHBOARD_KEY,
    queryFn: ({ signal }) => adminApi.get<Dashboard>("dashboard", {}, signal),
  });
}
