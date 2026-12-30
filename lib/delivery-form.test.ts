import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { missingFromUpdate } from "./delivery-form.ts";

const update = {
  status: "delivered" as const,
  riderName: "Musa",
  riderPhone: "08029998888",
  company: "",
  trackingNumber: "",
  note: "",
  reason: "",
  deliveryCode: "",
  retryOn: "",
};

describe("missingFromUpdate", () => {
  it("wants a code or a reason for Delivered", () => {
    assert.deepEqual(Object.keys(missingFromUpdate("out_for_delivery", update)), ["reason"]);
    assert.deepEqual(Object.keys(missingFromUpdate("out_for_delivery", { ...update, deliveryCode: "12" })), ["deliveryCode"]);
    assert.deepEqual(missingFromUpdate("out_for_delivery", { ...update, deliveryCode: "1234" }), {});
    assert.deepEqual(missingFromUpdate("failed", { ...update, reason: "They called" }), {});
  });

  it("wants a reason for a failed try, and for a return that did not follow one", () => {
    assert.deepEqual(Object.keys(missingFromUpdate("out_for_delivery", { ...update, status: "failed" })), ["reason"]);
    assert.deepEqual(Object.keys(missingFromUpdate("shipped", { ...update, status: "returned_to_store" })), ["reason"]);
    assert.deepEqual(missingFromUpdate("failed", { ...update, status: "returned_to_store" }), {});
  });

  it("wants a rider to send it out, but nothing when only details change", () => {
    const none = { ...update, status: "out_for_delivery" as const, riderName: " ", riderPhone: "" };
    assert.deepEqual(Object.keys(missingFromUpdate(null, none)), ["riderName", "riderPhone"]);
    assert.deepEqual(missingFromUpdate("out_for_delivery", none), {});
    assert.deepEqual(Object.keys(missingFromUpdate(null, { ...none, status: "shipped" })), ["company"]);
  });
});
