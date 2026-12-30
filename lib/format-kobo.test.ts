import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatKobo, formatShortKobo } from "./format.ts";

describe("formatKobo", () => {
  it("keeps the kobo and puts the minus first", () => {
    assert.equal(formatKobo(10850), "₦108.50");
    assert.equal(formatKobo(-9000), "−₦90.00");
    assert.equal(formatKobo(0), "₦0.00");
  });
});

describe("formatShortKobo", () => {
  it("shows small amounts in full, never as ₦0k", () => {
    assert.equal(formatShortKobo(11000), "₦110");
    assert.equal(formatShortKobo(10850), "₦108.50");
    assert.equal(formatShortKobo(49900), "₦499");
    assert.equal(formatShortKobo(-9000), "−₦90");
  });

  it("shortens large ones", () => {
    assert.equal(formatShortKobo(9_350_000), "₦93.5k");
    assert.equal(formatShortKobo(99_999_900), "₦1m");
    assert.equal(formatShortKobo(123_000_000), "₦1.2m");
  });
});
