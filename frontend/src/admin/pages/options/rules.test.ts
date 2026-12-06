import { describe, expect, it } from "vitest";

import type { Color, Size } from "../../api/options";
import { colorErrors, colorServerErrors, sizeError, sizeLabel, sizeServerError } from "./rules";

const mauve: Color = { id: 1, name_ar: "موف", name_en: "Mauve", hex: "#A9799A", product_count: 0 };
const xl: Size = { id: 1, name_ar: "XL", name_en: "XL", group: "letters", position: 0, product_count: 0 };

describe("colours", () => {
  it("checks the code and the names", () => {
    expect(colorErrors({ id: null, nameAr: "مُوف", nameEn: " ", hex: "#12345" }, [mauve])).toEqual({
      hex: "الكود لازم يكون # وبعدها 6 حروف أو أرقام، مثال: \u2066#D08478\u2069",
      ar: "فيه لون بنفس الاسم",
      en: "الاسم بالإنجليزي مطلوب",
    });
    expect(colorErrors({ id: 1, nameAr: "موف", nameEn: "Mauve", hex: "#a9799a" }, [mauve])).toEqual({});
  });

  it("maps the server's codes", () => {
    expect(colorServerErrors({ name_ar: "duplicate" })).toEqual({ ar: "فيه لون بنفس الاسم" });
    expect(colorServerErrors({ other: "x" })).toBeNull();
  });
});

describe("sizes", () => {
  it("writes and checks a size", () => {
    expect(sizeLabel("  x  xl ")).toBe("X XL");
    expect(sizeError("", [xl])).toBe("اسم المقاس مطلوب");
    expect(sizeError(sizeLabel("xl"), [xl])).toBe("المقاس ده موجود بالفعل");
    expect(sizeError("123456789", [xl])).toBe("اسم المقاس طويل، 8 حروف بالكتير");
    expect(sizeError("XXL", [xl])).toBe("");
    expect(sizeServerError({ name: "duplicate" })).toBe("المقاس ده موجود بالفعل");
    expect(sizeServerError({ group: "unknown" })).toBeNull();
  });
});
