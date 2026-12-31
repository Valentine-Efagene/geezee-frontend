import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  discountErrors,
  discountFor,
  discountKey,
  discounted,
  toDiscounts,
  toRules,
} from "./sales.ts";

const rule = (over: object) => ({
  productId: "p",
  variantId: null,
  planId: null,
  percentBps: null,
  amountKobo: null,
  ...over,
});

describe("sales", () => {
  it("takes a percentage or an amount off, in whole naira", () => {
    assert.equal(discounted(9_500_000, { unit: "percent", value: "33.33" }), 6_333_600);
    assert.equal(discounted(9_500_000, { unit: "amount", value: "20,000" }), 7_500_000);
    assert.equal(discounted(9_500_000, { unit: "amount", value: "95000" }), null);
    assert.equal(discounted(9_500_000, { unit: "percent", value: "100" }), null);
  });

  it("puts an option before its product, then a plan before every plan", () => {
    const all = toDiscounts([
      rule({ percentBps: 1000 }),
      rule({ planId: "full", percentBps: 500 }),
      rule({ variantId: "v", percentBps: 2000 }),
    ]);
    assert.equal(discountFor(all, "full", "p", "v")?.value, "20");
    assert.equal(discountFor(all, "full", "p", "other")?.value, "5");
    assert.equal(discountFor(all, "months", "p", "other")?.value, "10");
    assert.equal(discountFor(all, "full", "q", null), undefined);
  });

  it("saves what was typed and leaves out what was cleared", () => {
    const rules = [
      rule({ planId: "full", percentBps: 1250 }),
      rule({ variantId: "v", amountKobo: 500_000 }),
    ];
    const typed = toDiscounts(rules);
    assert.deepEqual(toRules(typed), rules);
    typed[discountKey(null, "p", "v")].value = " ";
    assert.deepEqual(toRules(typed), [rules[0]]);
  });

  it("says when a discount is as much as the cheapest option", () => {
    const products = [
      {
        id: "p",
        name: "Amber",
        status: "published",
        imageUrl: null,
        options: [
          { id: "v", label: "18", priceKobo: 1_000_000 },
          { id: "w", label: "20", priceKobo: 2_000_000 },
        ],
      },
    ];
    const typed = toDiscounts([
      rule({ amountKobo: 1_500_000 }),
      rule({ variantId: "w", amountKobo: 1_500_000 }),
    ]);
    assert.deepEqual(Object.keys(discountErrors(typed, products)), [
      discountKey(null, "p", null),
    ]);
  });
});
