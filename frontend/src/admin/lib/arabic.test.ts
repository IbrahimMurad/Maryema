import { describe, expect, it } from "vitest";

import { ago, phoneNumber, pieces } from "./arabic";

describe("pieces", () => {
  it("counts the Egyptian way", () => {
    expect([0, 1, 2, 3, 10, 11].map(pieces)).toEqual([
      "مفيش قطعة",
      "قطعة واحدة",
      "قطعتين",
      "3 قطع",
      "10 قطع",
      "11 قطعة",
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

describe("phoneNumber", () => {
  it("groups an Egyptian number", () => {
    expect(phoneNumber("201001234567")).toBe("+20 100 123 4567");
    expect(phoneNumber("447700900123")).toBe("+447700900123");
    expect(phoneNumber("")).toBe("—");
  });
});
