import type { ListFilters } from "../../api/products";
import type { Status } from "../../api/types";

const STATUSES: Status[] = ["published", "draft", "archived"];

/** The table's filters live in the URL, so links like ?status=draft work. */
export function readFilters(params: URLSearchParams): ListFilters {
  const status = params.get("status") as Status | null;
  const category = Number(params.get("category"));
  return {
    q: params.get("q") ?? "",
    category: Number.isInteger(category) && category > 0 ? category : null,
    status: status && STATUSES.includes(status) ? status : null,
  };
}

export function writeFilters(filters: ListFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", String(filters.category));
  if (filters.status) params.set("status", filters.status);
  return params;
}
