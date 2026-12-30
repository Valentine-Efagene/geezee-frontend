import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatNgn } from "./format.ts";

describe("formatNgn", () => {
  it("formats kobo as naira", () => {
    assert.equal(formatNgn(10000), "₦100");
  });

  it("does not print infinity when a price is missing", () => {
    assert.equal(formatNgn(Number.POSITIVE_INFINITY), "No price");
    assert.equal(formatNgn(Number.NaN), "No price");
  });
});
