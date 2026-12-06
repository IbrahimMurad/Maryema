import { describe, expect, it } from "vitest";

import { digits, type Draft, errorsOf, sampleOrder, savedAt, serverErrors } from "./rules";

const VALID: Draft = {
  name_ar: "مريمة",
  name_en: "Maryema",
  whatsapp: "201012345678",
  greeting_ar: "",
  greeting_en: "",
  delivery_ar: "",
  delivery_en: "",
  exchange_ar: "",
  exchange_en: "",
  hours_ar: "",
  hours_en: "",
  instagram: "",
  facebook: "",
  tiktok: "",
};

describe("errorsOf", () => {
  it("passes a complete form", () => {
    expect(errorsOf(VALID)).toEqual({});
  });

  it("needs both names and a number", () => {
    const errors = errorsOf({ ...VALID, name_ar: " ", name_en: "", whatsapp: "" });
    expect(Object.keys(errors)).toEqual(["name_ar", "name_en", "whatsapp"]);
    expect(errors.whatsapp).toContain("مطلوب");
  });

  it("wants an Egyptian mobile with 20 first", () => {
    for (const number of ["01012345678", "201312345678", "2010123456789"])
      expect(errorsOf({ ...VALID, whatsapp: number }).whatsapp).toContain("بيبدأ بـ 20");
    expect(errorsOf({ ...VALID, whatsapp: "201512345678" })).toEqual({});
  });

  it("takes https links only, or none", () => {
    expect(errorsOf({ ...VALID, instagram: "instagram.com/maryema" }).instagram).toBeDefined();
    expect(errorsOf({ ...VALID, tiktok: "http://tiktok.com/@m" }).tiktok).toBeDefined();
    expect(errorsOf({ ...VALID, facebook: " https://facebook.com/maryema " })).toEqual({});
  });
});

describe("serverErrors", () => {
  it("speaks the checks' words", () => {
    expect(serverErrors({ whatsapp: "required", facebook: "invalid" })).toEqual({
      whatsapp: "رقم واتساب مطلوب، عليه بتوصل كل الطلبات",
      facebook: "الرابط لازم يبدأ بـ https://",
    });
    expect(serverErrors({ greeting_ar: "too_long" })).toBeNull();
  });
});

it("keeps digits only", () => {
  expect(digits("+20 101-234 5678")).toBe("201012345678");
});

it("says when the settings were last saved", () => {
  const now = new Date(2026, 11, 6, 18, 0);
  expect(savedAt(new Date(2026, 11, 6, 15, 42).toISOString(), now)).toMatch(/^آخر حفظ: النهارده 3:42/);
  expect(savedAt(new Date(2026, 11, 1).toISOString(), now)).toBe("آخر حفظ: من 5 أيام");
});

it("starts the sample order with the greeting, or the default", () => {
  expect(sampleOrder("أهلاً").split("\n")[0]).toBe("أهلاً");
  expect(sampleOrder("  ").split("\n")[0]).toBe("السلام عليكم، حابة أطلب:");
});
