import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { missingFeesNote } from "./missing-fees.ts";

describe("missingFeesNote", () => {
  it("says nothing when every fee is in the books", () => {
    assert.equal(missingFeesNote(0), "");
  });

  it("counts the payments still to be looked up", () => {
    assert.match(missingFeesNote(1), /^Fees on 1 payment are not included yet\./);
    assert.match(missingFeesNote(2), /^Fees on 2 payments are not included yet\./);
  });
});
