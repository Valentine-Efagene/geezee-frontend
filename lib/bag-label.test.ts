import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bagAriaLabel } from "./bag-label.ts";

describe("bagAriaLabel", () => {
  it("says Open bag when empty", () => {
    assert.equal(bagAriaLabel(0), "Open bag");
  });

  it("uses the singular for one item", () => {
    assert.equal(bagAriaLabel(1), "Open bag, 1 item");
  });

  it("uses the plural for more than one", () => {
    assert.equal(bagAriaLabel(2), "Open bag, 2 items");
  });
});
