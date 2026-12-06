import { describe, expect, it } from "vitest";

import { ago, products } from "./arabic";

describe("products", () => {
  it("counts the Egyptian way", () => {
    expect([0, 1, 2, 3, 10, 11].map(products)).toEqual([
      "مفيش منتج",
      "منتج واحد",
      "منتجين",
      "3 منتجات",
      "10 منتجات",
      "11 منتج",
    ]);
  });
});

describe("ago", () => {
  const now = new Date(2026, 11, 6, 9, 0);
  it("counts calendar days, not hours", () => {
    expect(ago(new Date(2026, 11, 6, 1, 0).toISOString(), now)).toBe("النهارده");
    expect(ago(new Date(2026, 11, 5, 23, 0).toISOString(), now)).toBe("امبارح");
    expect(ago(new Date(2026, 11, 4).toISOString(), now)).toBe("من يومين");
    expect(ago(new Date(2026, 11, 1).toISOString(), now)).toBe("من 5 أيام");
    expect(ago(new Date(2026, 10, 1).toISOString(), now)).toBe("من 35 يوم");
  });
});
