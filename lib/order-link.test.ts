import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isExpiredLinkKey, trackingPath } from "./order-link.ts";

describe("isExpiredLinkKey", () => {
  const now = 1_800_000_000_000;

  it("reads the date in the key", () => {
    assert.equal(isExpiredLinkKey("v1.1800000001.abc", now), false);
    assert.equal(isExpiredLinkKey("v1.1800000000.abc", now), true);
  });

  it("never expires a token from checkout or an older email", () => {
    assert.equal(isExpiredLinkKey("0f".repeat(32), now), false);
    assert.equal(isExpiredLinkKey("", now), false);
  });
});

describe("trackingPath", () => {
  it("puts the key after the #, where servers do not see it", () => {
    assert.equal(trackingPath("3F9A12BC", "v1.1.x"), "/track?order=3F9A12BC#key=v1.1.x");
    assert.equal(trackingPath("3F9A12BC", null), "/track?order=3F9A12BC");
  });
});
