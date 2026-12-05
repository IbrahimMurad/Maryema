import { expect, it } from "vitest";

import { activeCount, flip, parseFilters, parseSort } from "./filters";

it("reads filters from the query string and ignores junk", () => {
  const params = new URLSearchParams("colors=3,7,x,-1&sizes=2&sale=1&sort=price_low");
  expect(parseFilters(params)).toEqual({ colors: [3, 7], sizes: [2], sale: true, stock: false });
  expect(parseSort(params)).toBe("price_low");
  expect(parseSort(new URLSearchParams("sort=random"))).toBe("new");
});

it("counts active filters like the filter button does", () => {
  expect(activeCount({ colors: [1, 2], sizes: [3], sale: true, stock: false })).toBe(4);
});

it("flips a value in and out of a list", () => {
  expect(flip([1, 2], 2)).toEqual([1]);
  expect(flip([1], 2)).toEqual([1, 2]);
});
