import { describe, expect, it } from "vitest";

import type { Category } from "../../api/categories";
import type { EditProduct } from "../../api/editor";
import type { Size } from "../../api/options";
import { checksOf, EMPTY_DRAFT, errorsOf, fromProduct, serverErrors, toInput } from "./draft";

const category = (id: number, parent_id: number | null): Category => ({
  id,
  parent_id,
  name_ar: "",
  name_en: "",
  slug: "",
  image: null,
  size_guide: "",
  position: 0,
  product_count: 0,
});
const size = (id: number, position: number): Size => ({ id, name_ar: "", name_en: "", group: "letters", position, product_count: 0 });

const product: EditProduct = {
  id: 7,
  slug: "abaya",
  name_ar: "عباية",
  name_en: "Abaya",
  description_ar: "",
  description_en: "",
  category_id: 2,
  price: 900,
  sale_price: 750,
  status: "published",
  attribute_value_ids: [5],
  images: [{ id: 3, url: "/m/3.jpg", color_id: 10, alt: "" }],
  stock: [
    { color_id: 10, size_id: 21, stock: 2 },
    { color_id: 10, size_id: 20, stock: 0 },
    { color_id: 11, size_id: 21, stock: 4 },
  ],
  updated_at: "",
};

describe("the editor's draft", () => {
  const sizes = [size(20, 1), size(21, 2)];
  const draft = fromProduct(product, [category(1, null), category(2, 1)], sizes);

  it("splits the category and orders colours and sizes", () => {
    expect([draft.top, draft.sub]).toEqual([1, 2]);
    expect(draft.colors).toEqual([10, 11]);
    expect(draft.sizes).toEqual([20, 21]);
    expect(draft.sale).toBe("750");
  });

  it("goes back to the API with every colour and size cell", () => {
    const input = toInput({ ...draft, nameAr: "  عباية  " });
    expect(input.name_ar).toBe("عباية");
    expect(input.category_id).toBe(2);
    expect(input.stock).toHaveLength(4); // the missing cell is saved as 0
    expect(input.stock).toContainEqual({ color_id: 11, size_id: 20, stock: 0 });
  });

  it("needs only the Arabic name for a draft, everything to publish", () => {
    expect(errorsOf(EMPTY_DRAFT)).toEqual({ ar: "اسم المنتج بالعربي مطلوب" });
    expect(Object.keys(errorsOf({ ...EMPTY_DRAFT, nameAr: "x", status: "published" }))).toEqual([
      "en",
      "cat",
      "price",
      "imgs",
      "colors",
      "sizes",
    ]);
  });

  it("keeps the sale below the price", () => {
    expect(errorsOf({ ...draft, sale: "900" }).sale).toBe("سعر الخصم لازم يكون أقل من السعر الأصلي (900 ج.م)");
  });

  it("maps server errors, or gives up on ones the form can't fix", () => {
    expect(serverErrors({ category: "required" }, { ...draft, top: null })).toEqual({
      cat: "القسم مطلوب عشان المنتج يظهر في مكانه",
    });
    expect(serverErrors({ images: "unknown" }, draft)).toBeNull();
  });

  it("checks readiness", () => {
    expect(checksOf(draft).every((check) => check.done)).toBe(true);
    expect(checksOf(EMPTY_DRAFT).filter((check) => check.done)).toHaveLength(0);
  });
});
