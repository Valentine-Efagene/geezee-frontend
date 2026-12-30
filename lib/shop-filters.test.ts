import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyFilters, filtersForApi, filtersToParams, hasFilters, priceLabel, readFilters, wholeNaira } from "./shop-filters.ts";

test("filters survive a round trip through the address", () => {
  const state = { ...emptyFilters, texture: "wavy", length: "18", min: "50000", sort: "price_asc" };
  const params = filtersToParams(state);
  assert.equal(params.toString(), "texture=wavy&length=18&min=50000&sort=price_asc");
  assert.deepEqual(readFilters((key) => params.get(key)), state);
  assert.equal(filtersToParams(emptyFilters).toString(), "");
});

test("typed prices keep only a sensible whole number", () => {
  assert.equal(wholeNaira("₦150,000"), "150000");
  assert.equal(wholeNaira("cheap"), "");
  assert.equal(wholeNaira("007"), "7");
  assert.equal(wholeNaira("99999999999999"), "");
});

test("the API is asked in kobo, with swapped limits put right", () => {
  assert.deepEqual(filtersForApi({ ...emptyFilters, min: "200000", max: "100000", q: "bob" }), {
    sort: "newest",
    minPriceKobo: "10000000",
    maxPriceKobo: "20000000",
  });
  assert.deepEqual(filtersForApi(emptyFilters), { sort: "newest" });
});

test("price label and active state", () => {
  assert.equal(priceLabel({ min: "", max: "" }), "Any");
  assert.equal(priceLabel({ min: "50000", max: "" }), "From ₦50,000");
  assert.equal(priceLabel({ min: "50000", max: "90000" }), "₦50,000 to ₦90,000");
  assert.equal(hasFilters(emptyFilters), false);
  assert.equal(hasFilters({ ...emptyFilters, max: "5" }), true);
});
