import { describe, expect, it } from "vitest";

import { fill, money, percentOff, pieces, prettyPhone } from "./format";

describe("money", () => {
  it("writes prices the way the design does", () => {
    expect(money(1250, "ar")).toBe("1,250 ج.م");
    expect(money(1250, "en")).toBe("EGP 1,250");
  });
});

describe("pieces", () => {
  it.each([
    [0, "مفيش قطع"],
    [1, "قطعة واحدة"],
    [2, "قطعتين"],
    [3, "3 قطع"],
    [10, "10 قطع"],
    [11, "11 قطعة"],
  ])("counts %i in Egyptian Arabic", (n, text) => {
    expect(pieces(n, "ar")).toBe(text);
  });

  it("counts in English", () => {
    expect([0, 1, 5].map((n) => pieces(n, "en"))).toEqual(["No pieces", "1 piece", "5 pieces"]);
  });
});

it("rounds the discount", () => {
  expect(percentOff(850, 720)).toBe(15);
});

it("spaces an Egyptian WhatsApp number", () => {
  expect(prettyPhone("201001234567")).toBe("+20 100 123 4567");
  expect(prettyPhone("")).toBe("");
});

describe("fill", () => {
  it("puts values in the template", () => {
    expect(fill("باقي {n} بس!", { n: 2 })).toBe("باقي 2 بس!");
    expect(fill("{missing}", {})).toBe("{missing}");
  });
});
