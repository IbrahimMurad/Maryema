import { describe, expect, it } from "vitest";

import { EMPTY_DETAILS, errorsOf, toCustomer } from "./form";

const filled = { name: "مريم", phone: "010 0123 4567", gov: "giza", address: "شارع الهرم، عمارة 5", note: " " };

describe("checkout form", () => {
  it("flags every missing field", () => {
    expect(errorsOf(EMPTY_DETAILS)).toEqual({ name: true, phone: true, gov: true, address: true });
  });

  it("accepts an Egyptian mobile with spaces", () => {
    expect(errorsOf(filled)).toEqual({});
    expect(errorsOf({ ...filled, phone: "0201234567" })).toEqual({ phone: true });
  });

  it("sends clean values and the governorate's name", () => {
    expect(toCustomer(filled, "en")).toEqual({
      name: "مريم",
      phone: "01001234567",
      governorate: "Giza",
      address: "شارع الهرم، عمارة 5",
      note: "",
    });
  });
});
