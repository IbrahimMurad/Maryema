import { describe, expect, it } from "vitest";

import type { ProductRow } from "../../api/products";
import { bulkMessage, categoryLabel, stockText } from "./rows";

const row: ProductRow = {
  id: 1,
  name: "عباية",
  status: "published",
  cover: null,
  category: { id: 2, name: "كاجوال", parent: "عبايات" },
  price: 900,
  sale_price: null,
  variant_count: 6,
  color_count: 2,
  size_count: 3,
  stock_total: 14,
  out_count: 0,
};

describe("product rows", () => {
  it("names the category under its parent", () => {
    expect(categoryLabel(row)).toBe("عبايات · كاجوال");
    expect(categoryLabel({ ...row, category: null })).toBe("بدون قسم");
  });

  it("describes stock", () => {
    expect(stockText(row)).toEqual({ main: "14 قطعة", sub: "2 لون · 3 مقاس", alert: false });
    expect(stockText({ ...row, out_count: 2 })).toMatchObject({ sub: "2 من 6 خلصوا", alert: true });
    expect(stockText({ ...row, stock_total: 0, out_count: 6 }).main).toBe("خلص");
    expect(stockText({ ...row, variant_count: 0 }).main).toBe("مفيش مقاسات");
  });

  it("reports a bulk change and what was skipped", () => {
    expect(bulkMessage("published", 3, 0)).toBe("اتنشر 3 منتجات");
    expect(bulkMessage("published", 2, 1)).toBe("اتنشر منتجين، ومنتج ناقصه بيانات");
  });
});
