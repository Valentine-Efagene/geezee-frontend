import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { orderSteps } from "./order-steps.ts";

const base = {
  status: "paid" as const,
  createdAt: "2026-12-01T08:00:00Z",
  paidAt: "2026-12-01T08:05:00Z",
  pickup: false,
};

describe("orderSteps", () => {
  it("stops at Placed until the order is paid", () => {
    const steps = orderSteps({ ...base, status: "placed", paidAt: null, tracking: null });
    assert.deepEqual(steps.filter((s) => s.done).map((s) => s.label), ["Placed"]);
  });

  it("gives each step the time it happened, and none to one that was skipped", () => {
    const steps = orderSteps({
      ...base,
      tracking: {
        status: "out_for_delivery",
        courier: null,
        events: [
          { status: "out_for_delivery", note: null, createdAt: "2026-12-02T09:00:00Z" },
          { status: "preparing", note: null, createdAt: "2026-12-01T10:00:00Z" },
        ],
      },
    });
    assert.deepEqual(
      steps.map((s) => [s.label, s.done, s.at]),
      [
        ["Placed", true, base.createdAt],
        ["Paid", true, base.paidAt],
        ["Preparing", true, "2026-12-01T10:00:00Z"],
        ["Shipped", true, null],
        ["Out for delivery", true, "2026-12-02T09:00:00Z"],
        ["Delivered", false, null],
      ],
    );
  });

  it("uses the pickup steps for pickup", () => {
    const steps = orderSteps({ ...base, pickup: true, tracking: null });
    assert.equal(steps.at(-1)?.label, "Picked up");
  });
});
