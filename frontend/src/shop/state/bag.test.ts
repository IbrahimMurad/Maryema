import { describe, expect, it } from "vitest";

import type { BagVariant } from "../../api/types";
import { reconcile } from "./bag";

const variant = (id: number, stock: number) => ({ id, stock }) as BagVariant;

describe("reconcile", () => {
  it("keeps a bag that still fits", () => {
    const lines = [{ variantId: 1, qty: 2 }];
    expect(reconcile(lines, [variant(1, 5)])).toEqual({ lines, changed: false });
  });

  it("drops gone and sold-out lines and caps quantities", () => {
    const lines = [
      { variantId: 1, qty: 1 }, // unpublished: not in the answer
      { variantId: 2, qty: 1 }, // sold out
      { variantId: 3, qty: 4 }, // two left
      { variantId: 4, qty: 1 },
    ];
    expect(reconcile(lines, [variant(2, 0), variant(3, 2), variant(4, 9)])).toEqual({
      lines: [
        { variantId: 3, qty: 2 },
        { variantId: 4, qty: 1 },
      ],
      changed: true,
    });
  });
});
