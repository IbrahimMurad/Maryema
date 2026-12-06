import { describe, expect, it } from "vitest";

import type { Attention } from "../../api/dashboard";
import { issueOf } from "./attention";

const base: Attention = {
  product: { id: 1, name: "عباية", status: "published", cover: null },
  kind: "low",
  missing: [],
  sizes_out: [],
  pieces_out: [],
  pieces_left: 0,
};

describe("issueOf", () => {
  it("names what a draft lacks", () => {
    expect(issueOf({ ...base, kind: "draft", missing: ["name_en", "images"] })).toBe(
      "مسودة ناقصها الاسم بالإنجليزي والصور",
    );
  });

  it("says how few pieces are left", () => {
    expect(issueOf({ ...base, pieces_left: 2 })).toBe("فاضل قطعتين بس");
  });

  it("lists sizes gone everywhere, then up to two other pieces", () => {
    const pieces = [
      { color: "أسود", size: "M" },
      { color: "بيج", size: "L" },
      { color: "كحلي", size: "XL" },
    ];
    expect(issueOf({ ...base, kind: "sold_out", sizes_out: ["S"], pieces_out: pieces })).toBe(
      "خلص مقاس S في كل الألوان · خلص أسود M، بيج L",
    );
  });
});
