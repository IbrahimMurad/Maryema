import { describe, expect, it } from "vitest";

import type { Attribute } from "../../api/options";
import { deleteBody, nameError, serverError, valueError } from "./rules";

const value = (id: number, value_ar: string) => ({ id, value_ar, value_en: "", position: id, product_count: 0 });
const material: Attribute = {
  id: 1,
  name_ar: "الخامة",
  name_en: "Material",
  position: 0,
  product_count: 5,
  values: [value(1, "قطن"), value(2, "كريب"), value(3, "شيفون")],
};

describe("attributes page", () => {
  it("checks names and values, spelled either way", () => {
    expect(nameError({ id: null, nameAr: "الخامه", nameEn: "" }, [material])).toBe("فيه خاصية بنفس الاسم");
    expect(nameError({ id: 1, nameAr: "الخامة", nameEn: "" }, [material])).toBe("");
    expect(nameError({ id: null, nameAr: " ", nameEn: "" }, [material])).toBe("اسم الخاصية مطلوب");
    expect(valueError(" قُطن ", material)).toBe("«قُطن» موجود بالفعل في الخامة");
    expect(valueError("كتان", material)).toBe("");
  });

  it("maps the server's answers", () => {
    expect(serverError({ value_ar: "duplicate" }, "قطن", material)).toBe("«قطن» موجود بالفعل في الخامة");
    expect(serverError({ ids: "mismatch" }, "")).toBeNull();
  });

  it("says what a delete takes with it", () => {
    expect(deleteBody(material)).toBe("هتتحذف هي و3 اختيارات، وهتتشال من 5 منتجات. مش هينفع نرجّعها بعد كده.");
    expect(deleteBody({ ...material, values: [], product_count: 0 })).toBe("هتتحذف. مش هينفع نرجّعها بعد كده.");
  });
});
