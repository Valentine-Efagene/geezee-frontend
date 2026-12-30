import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deliveryTimeFor, formatEstimate } from "./delivery-times.ts";

const times = [
  { label: "Lagos", state: "Lagos", minDays: 2, maxDays: 3 },
  { label: "Other states", state: null, minDays: 3, maxDays: 7 },
];

describe("delivery times", () => {
  it("uses the state's own time, or the one for other states", () => {
    assert.equal(deliveryTimeFor(times, "lagos")?.maxDays, 3);
    assert.equal(deliveryTimeFor(times, "Oyo")?.maxDays, 7);
    assert.equal(deliveryTimeFor([], "Oyo"), undefined);
  });

  it("shows dates once paid and a number of days before", () => {
    const range = { minDays: 2, maxDays: 3 };
    assert.equal(
      formatEstimate({ ...range, from: "2026-12-01", to: "2026-12-02" }),
      "Tue 1 Dec to Wed 2 Dec",
    );
    assert.equal(
      formatEstimate({ ...range, from: null, to: null }),
      "2–3 business days after payment",
    );
  });
});
