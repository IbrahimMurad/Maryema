import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { CATEGORIES_KEY } from "./categories";
import { adminApi } from "./client";
import { DASHBOARD_KEY } from "./dashboard";
import { ATTRIBUTES_KEY, COLORS_KEY, SIZES_KEY } from "./options";
import { PRODUCTS_KEY } from "./products";
import type { Status } from "./types";

export type EditImage = { id: number; url: string; color_id: number | null; alt: string };
export type StockRow = { color_id: number; size_id: number; stock: number };

export type EditProduct = {
  id: number;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  category_id: number | null;
  price: number;
  sale_price: number | null;
  status: Status;
  attribute_value_ids: number[];
  images: EditImage[];
  stock: StockRow[];
  updated_at: string;
};

export type ProductInput = Omit<EditProduct, "id" | "slug" | "updated_at" | "images"> & {
  images: { id: number; color_id: number | null; alt: string }[];
};

/** 400 from a save: field → required | not_below_price | unknown | duplicate | too_many. */
export type SaveErrors = Record<string, string>;

const productKey = (id: number) => [...PRODUCTS_KEY, "one", id] as const;

export function useProduct(id: number | null) {
  return useQuery({
    queryKey: productKey(id ?? 0),
    queryFn: ({ signal }) => adminApi.get<EditProduct>(`products/${id}`, {}, signal),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** Everything a save changes the counts of. */
function useRefreshCatalog() {
  const client = useQueryClient();
  return () => {
    for (const key of [PRODUCTS_KEY, DASHBOARD_KEY, CATEGORIES_KEY, COLORS_KEY, SIZES_KEY, ATTRIBUTES_KEY])
      void client.invalidateQueries({ queryKey: key });
  };
}

export function useSaveProduct() {
  const client = useQueryClient();
  const refresh = useRefreshCatalog();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: ProductInput }) =>
      id === null ? adminApi.post<EditProduct>("products", input) : adminApi.put<EditProduct>(`products/${id}`, input),
    onSuccess: (product) => {
      refresh();
      client.setQueryData(productKey(product.id), product); // the editor reopens on it without a refetch
    },
  });
}

export function useDeleteProduct() {
  const client = useQueryClient();
  const refresh = useRefreshCatalog();
  return useMutation({
    mutationFn: (id: number) => adminApi.delete<null>(`products/${id}`),
    onSuccess: (_, id) => {
      client.removeQueries({ queryKey: productKey(id) });
      refresh();
    },
  });
}

export function useUploadImage() {
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return adminApi.post<{ id: number; url: string }>("products/images", form);
    },
  });
}
