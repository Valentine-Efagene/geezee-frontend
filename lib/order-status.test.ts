import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cancellationMessage, isCancelled, type Cancellation } from "./order-status.ts";

const asked = (status: Cancellation["status"]) => ({
  status: "paid" as const,
  cancellation: { status, reason: null, note: null, requestedAt: "2026-12-01T08:00:00Z", decidedAt: null },
});

describe("order status", () => {
  it("counts a paid order as cancelled only once the shop agrees", () => {
    assert.equal(isCancelled(asked("requested")), false);
    assert.equal(isCancelled(asked("declined")), false);
    assert.equal(isCancelled(asked("approved")), true);
    assert.equal(isCancelled({ status: "cancelled" }), true);
  });

  it("says the refund is on its way until the money has gone", () => {
    assert.match(cancellationMessage(asked("approved"))!, /on its way/);
    assert.match(cancellationMessage({ ...asked("approved"), refundedKobo: 9_350_000 })!, /93,500 refunded/);
  });

  it("has nothing to say about an ordinary order", () => {
    assert.equal(cancellationMessage({ status: "paid", cancellation: null }), null);
  });
});
