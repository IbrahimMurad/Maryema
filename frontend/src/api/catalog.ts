import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { useLanguage } from "../i18n/language";
import { get } from "./client";
import type { BagVariant, Category, Facets, Page, ProductCard, ProductDetail, ProductQuery, Store } from "./types";

/* One hook per endpoint. The language is part of every cache key, so
 * switching it refetches names in the other language. */

export function useCategories() {
  const { lang } = useLanguage();
  return useQuery({
    queryKey: ["categories", lang],
    queryFn: ({ signal }) => get<Category[]>("catalog/categories", lang, {}, signal),
  });
}

export function useProducts(query: ProductQuery, enabled = true) {
  const { lang } = useLanguage();
  return useQuery({
    queryKey: ["products", lang, query],
    queryFn: ({ signal }) => get<Page<ProductCard>>("catalog/products", lang, query, signal),
    enabled,
  });
}

export const PAGE_SIZE = 24;

/** A list that grows with "Show more"; keeps the old list while filters change. */
export function useProductPages(query: ProductQuery, enabled = true) {
  const { lang } = useLanguage();
  return useInfiniteQuery({
    queryKey: ["product-pages", lang, query],
    queryFn: ({ signal, pageParam }) =>
      get<Page<ProductCard>>("catalog/products", lang, { ...query, page: pageParam, page_size: PAGE_SIZE }, signal),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (pages.length * PAGE_SIZE < last.count ? pages.length + 1 : undefined),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Saved pieces by id; keeps showing them while a heart is untapped. */
export function useSavedProducts(ids: number[]) {
  const { lang } = useLanguage();
  const sorted = [...ids].sort((a, b) => a - b);
  return useQuery({
    queryKey: ["saved", lang, sorted],
    queryFn: ({ signal }) =>
      get<Page<ProductCard>>("catalog/products", lang, { ids: sorted, page_size: 100 }, signal),
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
  });
}

export function useFacets(query: ProductQuery, enabled = true) {
  const { lang } = useLanguage();
  return useQuery({
    queryKey: ["facets", lang, query],
    queryFn: ({ signal }) => get<Facets>("catalog/products/facets", lang, query, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useProduct(slug: string) {
  const { lang } = useLanguage();
  return useQuery({
    queryKey: ["product", lang, slug],
    queryFn: ({ signal }) => get<ProductDetail>(`catalog/products/${encodeURIComponent(slug)}`, lang, {}, signal),
  });
}

export function useRelated(slug: string) {
  const { lang } = useLanguage();
  return useQuery({
    queryKey: ["related", lang, slug],
    queryFn: ({ signal }) =>
      get<ProductCard[]>(`catalog/products/${encodeURIComponent(slug)}/related`, lang, {}, signal),
  });
}

export function useBagVariants(ids: number[]) {
  const { lang } = useLanguage();
  const sorted = [...ids].sort((a, b) => a - b); // same bag, same cache entry
  return useQuery({
    queryKey: ["variants", lang, sorted],
    queryFn: ({ signal }) => get<BagVariant[]>("catalog/variants", lang, { ids: sorted }, signal),
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
  });
}

export function useStoreInfo() {
  const { lang } = useLanguage();
  return useQuery({
    queryKey: ["store", lang],
    queryFn: ({ signal }) => get<Store>("store/settings", lang, {}, signal),
    staleTime: 30 * 60_000,
  });
}
