import { useSearchParams } from "react-router";

import type { Sort } from "../../../api/types";

/** What the filter sheet narrows a list by. Kept in the URL, so a filtered
 * list survives a refresh, the back button and being shared. */
export type Filters = { colors: number[]; sizes: number[]; sale: boolean; stock: boolean };

export const NO_FILTERS: Filters = { colors: [], sizes: [], sale: false, stock: false };

const SORTS: Sort[] = ["new", "price_low", "price_high"];

export function activeCount(filters: Filters): number {
  return filters.colors.length + filters.sizes.length + Number(filters.sale) + Number(filters.stock);
}

const ids = (value: string | null): number[] =>
  (value ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);

export function parseFilters(params: URLSearchParams): Filters {
  return {
    colors: ids(params.get("colors")),
    sizes: ids(params.get("sizes")),
    sale: params.get("sale") === "1",
    stock: params.get("stock") === "1",
  };
}

export function parseSort(params: URLSearchParams): Sort {
  const sort = params.get("sort");
  return SORTS.find((s) => s === sort) ?? "new";
}

function write(params: URLSearchParams, key: string, value: string) {
  if (value) params.set(key, value);
  else params.delete(key);
}

export function useListParams() {
  const [params, setParams] = useSearchParams();
  const filters = parseFilters(params);
  const sort = parseSort(params);

  const setFilters = (next: Filters) =>
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        write(updated, "colors", next.colors.join(","));
        write(updated, "sizes", next.sizes.join(","));
        write(updated, "sale", next.sale ? "1" : "");
        write(updated, "stock", next.stock ? "1" : "");
        return updated;
      },
      { replace: true },
    );

  const setSort = (next: Sort) =>
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        write(updated, "sort", next === "new" ? "" : next);
        return updated;
      },
      { replace: true },
    );

  return { filters, sort, setFilters, setSort, search: params.toString() };
}

/** Toggle `value` in a list. */
export const flip = (list: number[], value: number): number[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
