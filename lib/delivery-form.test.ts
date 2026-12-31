import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { keepEdits, missingFromUpdate } from "./delivery-form.ts";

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

  it("wants a rider to send it out, and while it is out", () => {
    const none = { ...update, status: "out_for_delivery" as const, riderName: " ", riderPhone: "" };
    assert.deepEqual(Object.keys(missingFromUpdate(null, none)), ["riderName", "riderPhone"]);
    assert.deepEqual(Object.keys(missingFromUpdate("out_for_delivery", none)), ["riderName", "riderPhone"]);
    assert.deepEqual(Object.keys(missingFromUpdate(null, { ...none, status: "shipped" })), ["company"]);
    assert.deepEqual(missingFromUpdate(null, { ...none, status: "shipped", company: "GIG" }), {});
  });

  it("points at the half of the rider that is missing or wrong", () => {
    const shipped = { ...update, status: "shipped" as const };
    assert.deepEqual(Object.keys(missingFromUpdate(null, { ...shipped, riderPhone: "" })), ["riderPhone"]);
    assert.deepEqual(Object.keys(missingFromUpdate(null, { ...shipped, riderName: "" })), ["riderName"]);
    for (const riderPhone of ["0802", "call me"])
      assert.deepEqual(missingFromUpdate("shipped", { ...shipped, riderPhone }), { riderPhone: "Enter a complete phone number" });
    for (const riderPhone of ["0802 999 8888", "+2348029998888", "+447911123456"])
      assert.deepEqual(missingFromUpdate("shipped", { ...shipped, riderPhone }), {});
    // An old number that was not touched does not stop the rest from being saved.
    assert.deepEqual(missingFromUpdate("shipped", { ...shipped, riderPhone: "0802999" }, "0802999"), {});
  });
});

describe("keepEdits", () => {
  const before = { ...update, status: "shipped" as const };
  const after = { ...update, status: "out_for_delivery" as const, riderName: "Sani" };

  it("takes what the server changed and keeps what was typed", () => {
    assert.deepEqual(keepEdits({ ...before, note: "Half" }, before, after, ["out_for_delivery", "delivered"]), { ...after, note: "Half" });
    assert.equal(keepEdits({ ...before, riderName: "Bala" }, before, after, ["out_for_delivery"]).riderName, "Bala");
  });

  it("keeps a chosen status only while it is still possible", () => {
    const chosen = { ...before, status: "failed" as const };
    assert.equal(keepEdits(chosen, before, after, ["out_for_delivery", "failed"]).status, "failed");
    assert.equal(keepEdits(chosen, before, after, ["out_for_delivery"]).status, "out_for_delivery");
  });
});
