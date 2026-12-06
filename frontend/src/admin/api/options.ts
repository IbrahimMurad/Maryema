import { useQuery } from "@tanstack/react-query";

import { adminApi } from "./client";

export type Color = { id: number; name_ar: string; name_en: string; hex: string; product_count: number };
export type Size = { id: number; name_ar: string; name_en: string; group: string; position: number; product_count: number };
export type AttributeValue = { id: number; value_ar: string; value_en: string; position: number; product_count: number };
export type Attribute = { id: number; name_ar: string; name_en: string; position: number; values: AttributeValue[] };

export const COLORS_KEY = ["admin", "colors"] as const;
export const SIZES_KEY = ["admin", "sizes"] as const;
export const ATTRIBUTES_KEY = ["admin", "attributes"] as const;

export function useColors() {
  return useQuery({ queryKey: COLORS_KEY, queryFn: ({ signal }) => adminApi.get<Color[]>("colors", {}, signal) });
}

/** In size order. */
export function useSizes() {
  return useQuery({ queryKey: SIZES_KEY, queryFn: ({ signal }) => adminApi.get<Size[]>("sizes", {}, signal) });
}

export function useAttributes() {
  return useQuery({
    queryKey: ATTRIBUTES_KEY,
    queryFn: ({ signal }) => adminApi.get<Attribute[]>("attributes", {}, signal),
  });
}
