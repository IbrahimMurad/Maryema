import type { ProductRow } from "../../api/products";
import type { Status } from "../../api/types";
import { pieces } from "../../../i18n/format";
import { plural, products } from "../../lib/arabic";

export const categoryLabel = (row: ProductRow) =>
  row.category.parent ? `${row.category.parent} · ${row.category.name}` : row.category.name;

export function stockText(row: ProductRow): { main: string; sub: string; alert: boolean } {
  if (!row.variant_count) return { main: "مفيش مقاسات", sub: "", alert: false };
  return {
    main: row.stock_total ? pieces(row.stock_total, "ar") : "خلص",
    sub: row.out_count
      ? `${row.out_count} من ${row.variant_count} خلصوا`
      : `${row.color_count} لون · ${row.size_count} مقاس`,
    alert: !row.stock_total || row.out_count > 0,
  };
}

const VERBS: Record<Status, string> = { published: "اتنشر", draft: "اتحول لمسودة", archived: "اتأرشف" };

/** The toast after changing several products at once. */
export function bulkMessage(status: Status, done: number, skipped: number): string {
  const missing = skipped ? `، و${plural(skipped, "منتج", "منتجين", "منتجات", "منتج")} ناقصه بيانات` : "";
  return `${VERBS[status]} ${products(done)}${missing}`;
}
