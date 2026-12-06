import { describe, expect, it } from "vitest";

import type { Category } from "../../api/categories";
import { formErrors, inUseBody, sectionsOf, serverErrors } from "./tree";

const cat = (id: number, parent_id: number | null, name_ar: string, name_en: string, product_count = 0): Category => ({
  id,
  parent_id,
  name_ar,
  name_en,
  slug: "",
  image: null,
  size_guide: "",
  position: 0,
  product_count,
});

const list = [cat(1, null, "طرح", "Hijabs", 2), cat(2, 1, "شيفون", "Chiffon", 3), cat(3, null, "عبايات", "Abayas")];

describe("categories page", () => {
  it("groups sections with their subs and sums their products", () => {
    const sections = sectionsOf(list);
    expect(sections.map((section) => [section.category.id, section.subs.length, section.total])).toEqual([
      [1, 1, 5],
      [3, 0, 0],
    ]);
  });

  it("checks names among siblings only, spelled either way", () => {
    const form = { id: null, nameAr: "شِيفون", nameEn: " chiffon", parent: 1 };
    expect(formErrors(form, list)).toEqual({
      ar: "فيه قسم بنفس الاسم في نفس المستوى",
      en: "الاسم ده مستخدم في نفس المستوى",
    });
    expect(formErrors({ ...form, parent: 3 }, list)).toEqual({});
    expect(formErrors({ ...form, id: 2 }, list)).toEqual({}); // its own name
    expect(formErrors({ id: null, nameAr: " ", nameEn: "", parent: null }, list)).toEqual({
      ar: "الاسم بالعربي مطلوب",
      en: "الاسم بالإنجليزي مطلوب",
    });
  });

  it("maps the server's name errors, not its tree ones", () => {
    expect(serverErrors({ name_ar: "duplicate" })).toEqual({ ar: "فيه قسم بنفس الاسم في نفس المستوى" });
    expect(serverErrors({ parent_id: "too_deep" })).toBeNull();
  });

  it("says what is still under a category", () => {
    expect(inUseBody(2, 5)).toBe("تحته قسمين فرعيين، وفيه 5 منتجات. لازم يتنقلوا لقسم تاني الأول عشان مفيش منتج يضيع من المتجر.");
    expect(inUseBody(0, 1)).toMatch(/^فيه منتج واحد\./);
  });
});
