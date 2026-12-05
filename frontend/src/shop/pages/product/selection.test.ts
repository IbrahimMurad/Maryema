import { describe, expect, it } from "vitest";

import type { ProductDetail } from "../../../api/types";
import { colorSoldOut, firstColor, onlySize, photosOf, stockOf } from "./selection";

const color = (id: number) => ({ id, name: `c${id}`, hex: "#000" });
const size = (id: number) => ({ id, name: `s${id}`, single: false });
const image = (color_id: number | null) => ({ url: `/${color_id}.svg`, alt: "", color_id });

const product = {
  colors: [color(1), color(2)],
  sizes: [size(10), size(11)],
  variants: [
    { id: 100, color_id: 1, size_id: 10, stock: 0 },
    { id: 101, color_id: 1, size_id: 11, stock: 0 },
    { id: 102, color_id: 2, size_id: 10, stock: 4 },
  ],
  images: [image(1), image(2), image(null)],
} as unknown as ProductDetail;

describe("product selection", () => {
  it("reads stock per colour and size", () => {
    expect(stockOf(product, 2, 10)).toBe(4);
    expect(stockOf(product, 2, 11)).toBe(0); // not made
    expect(colorSoldOut(product, 1)).toBe(true);
    expect(colorSoldOut(product, 2)).toBe(false);
  });

  it("starts on a colour in stock", () => {
    expect(firstColor(product)).toBe(2);
    expect(firstColor({ ...product, variants: [] })).toBe(1);
    expect(firstColor({ ...product, colors: [] })).toBeNull();
  });

  it("picks the size only when there is one", () => {
    expect(onlySize(product)).toBeNull();
    expect(onlySize({ ...product, sizes: [size(10)] })).toBe(10);
  });

  it("shows the colour's photos and untagged ones", () => {
    expect(photosOf(product, 2).map((p) => p.color_id)).toEqual([2, null]);
    const tagged = { ...product, images: [image(1)] };
    expect(photosOf(tagged, 2)).toEqual(tagged.images);
  });
});
