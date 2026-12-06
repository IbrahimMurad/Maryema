import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminApi } from "./client";
import { DASHBOARD_KEY } from "./dashboard";
import { PRODUCTS_KEY } from "./products";

export type SizeGroup = "one" | "free" | "letters" | "length";
export type Color = { id: number; name_ar: string; name_en: string; hex: string; product_count: number };
export type Size = { id: number; name_ar: string; name_en: string; group: SizeGroup; position: number; product_count: number };
export type AttributeValue = { id: number; value_ar: string; value_en: string; position: number; product_count: number };
export type Attribute = {
  id: number;
  name_ar: string;
  name_en: string;
  position: number;
  product_count: number; // products with any of its values
  values: AttributeValue[];
};

export type ColorInput = { name_ar: string; name_en: string; hex: string };
/** 409 on delete: how many products are stocked in it. */
export type InUse = { detail: string; products: number };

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

/** After a change, or a refusal that means the page was stale: products show these names too. */
function useRefresh(key: readonly string[]) {
  const client = useQueryClient();
  return () => {
    for (const each of [key, PRODUCTS_KEY, DASHBOARD_KEY]) void client.invalidateQueries({ queryKey: each });
  };
}

export function useSaveColor() {
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: ColorInput }) =>
      id === null ? adminApi.post<Color>("colors", input) : adminApi.put<Color>(`colors/${id}`, input),
    onSettled: useRefresh(COLORS_KEY),
  });
}

export function useDeleteColor() {
  return useMutation({
    mutationFn: (id: number) => adminApi.delete<null>(`colors/${id}`),
    onSettled: useRefresh(COLORS_KEY),
  });
}

export function useAddSize() {
  return useMutation({
    mutationFn: (input: { name: string; group: SizeGroup }) => adminApi.post<Size>("sizes", input),
    onSettled: useRefresh(SIZES_KEY),
  });
}

export function useDeleteSize() {
  return useMutation({
    mutationFn: (id: number) => adminApi.delete<null>(`sizes/${id}`),
    onSettled: useRefresh(SIZES_KEY),
  });
}
