import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { planRefund, suggestedPercent, type RefundChoice } from "./refund-plan.ts";

const ctx = {
  orderId: "order-1",
  subtotalKobo: 9_000_000,
  deliveryFeeKobo: 350_000,
  totalKobo: 9_350_000,
  productRefundedKobo: 0,
  shippingRefundedKobo: 0,
  productRemainingKobo: 9_000_000,
  shippingRemainingKobo: 350_000,
};
const rules = (restockingPercent: number | null) => ({ restockingPercent, exclusions: [] });

/** The form as it opens for this fee, then what the admin does. */
const open = (fee: number | null, choice: Partial<RefundChoice> = {}): RefundChoice => ({
  product: "none",
  restockingPercent: suggestedPercent(ctx, rules(fee)),
  productNaira: "",
  includeShipping: false,
  ...choice,
});
const planned = (choice: RefundChoice, context = ctx) => {
  const plan = planRefund(context, choice);
  assert.ok(!("error" in plan), "error" in plan ? plan.error : "");
  return plan;
};
const refused = (choice: RefundChoice, message: RegExp, context = ctx) => {
  const plan = planRefund(context, choice);
  assert.ok("error" in plan);
  assert.match(plan.error, message);
};

describe("suggestedPercent", () => {
  it("fills in a fee above 0 only", () => {
    assert.equal(suggestedPercent(ctx, rules(7.5)), "7.5");
    assert.equal(suggestedPercent(ctx, rules(0)), "");
    assert.equal(suggestedPercent(ctx, rules(null)), "");
    assert.equal(suggestedPercent(ctx, null), "");
  });

  it("leaves it out once part of the product price is back", () => {
    assert.equal(suggestedPercent({ ...ctx, productRemainingKobo: 900_000 }, rules(10)), "");
  });
});

for (const [name, fee] of [["0", 0], ["above 0", 10], ["unset", null]] as const) {
  describe(`planRefund with a restocking fee of ${name}`, () => {
    it("refunds only the shipping when only shipping is ticked", () => {
      const plan = planned(open(fee, { includeShipping: true }));
      assert.deepEqual(plan.body, { orderId: "order-1", productRefundKobo: 0, shippingRefundKobo: 350_000 });
      assert.equal(plan.productKobo, 0);
      assert.equal(plan.totalKobo, 350_000);
    });

    it("refuses when nothing is chosen", () => {
      refused(open(fee), /Choose a product refund/);
    });
  });
}

describe("planRefund", () => {
  it("applies the configured fee to a product refund", () => {
    const plan = planned(open(10, { product: "less_restocking" }));
    assert.deepEqual(plan.body, { orderId: "order-1", productDeductionPercent: 10, shippingRefundKobo: 0 });
    assert.deepEqual([plan.productKobo, plan.withheldKobo, plan.totalKobo], [8_100_000, 900_000, 8_100_000]);
  });

  it("applies an edited fee, and adds shipping when ticked", () => {
    const plan = planned(open(10, { product: "less_restocking", restockingPercent: "15", includeShipping: true }));
    assert.deepEqual(plan.body, { orderId: "order-1", productDeductionPercent: 15, shippingRefundKobo: 350_000 });
    assert.equal(plan.totalKobo, 7_650_000 + 350_000);
  });

  it("rounds the fee down to a whole kobo, as the API does", () => {
    const plan = planned(open(7.5, { product: "less_restocking" }), { ...ctx, productRemainingKobo: 999_999 });
    assert.deepEqual([plan.withheldKobo, plan.productKobo], [74_999, 925_000]);
  });

  it("keeps nothing back at a typed 0", () => {
    const plan = planned(open(0, { product: "less_restocking", restockingPercent: "0" }));
    assert.deepEqual(plan.body, { orderId: "order-1", productDeductionPercent: 0, shippingRefundKobo: 0 });
    assert.equal(plan.totalKobo, 9_000_000);
  });

  it("does not guess a blank or impossible fee", () => {
    refused(open(null, { product: "less_restocking" }), /restocking %/);
    refused(open(null, { product: "less_restocking", restockingPercent: "101", includeShipping: true }), /restocking %/);
  });

  it("refunds the full remaining product with no fee", () => {
    const plan = planned(open(10, { product: "full" }));
    assert.deepEqual(plan.body, { orderId: "order-1", productRefundKobo: 9_000_000, shippingRefundKobo: 0 });
    assert.equal(plan.withheldKobo, 0);
  });

  it("refunds a typed amount with no fee", () => {
    const plan = planned(open(10, { product: "amount", productNaira: "1500.55", includeShipping: true }));
    assert.deepEqual(plan.body, { orderId: "order-1", productRefundKobo: 150_055, shippingRefundKobo: 350_000 });
  });

  it("does not drop a chosen product refund that has no amount, or too much", () => {
    refused(open(10, { product: "amount", includeShipping: true }), /Enter the product amount/);
    refused(open(10, { product: "amount", productNaira: "90000.01" }), /more than what is left/);
  });

  it("refuses when the choices come to nothing", () => {
    refused(open(null, { product: "less_restocking", restockingPercent: "100" }), /nothing to refund/);
    refused(open(null, { includeShipping: true }), /nothing to refund/, { ...ctx, shippingRemainingKobo: 0 });
  });
});
