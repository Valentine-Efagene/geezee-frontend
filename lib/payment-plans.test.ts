import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  examplePayments,
  formatDay,
  leftToAssign,
  parsePercent,
  stepErrors,
  toSteps,
} from "./payment-plans.ts";

describe("payment plans", () => {
  it("reads percentages with up to two decimals", () => {
    assert.equal(parsePercent("30"), 3000);
    assert.equal(parsePercent("33.33%"), 3333);
    assert.equal(parsePercent("100"), 10_000);
    for (const wrong of ["", "abc", "-5", "101", "1.234"]) {
      assert.equal(parsePercent(wrong), null, wrong);
    }
  });

  it("says how much of the price is left to assign", () => {
    const steps = [{ percent: "30", days: "" }, { percent: "40", days: "30" }];
    assert.equal(leftToAssign(steps), 3000);
    assert.equal(leftToAssign([...steps, { percent: "40", days: "60" }]), -1000);
  });

  it("wants each payment to be due after the one before it", () => {
    const errors = stepErrors([
      { percent: "30", days: "" },
      { percent: "40", days: "30" },
      { percent: "0", days: "30" },
    ]);
    assert.deepEqual(Object.keys(errors), ["percent-2", "days-2"]);
    assert.match(errors["days-2"], /more than 30/);
  });

  it("gives the last payment what rounding left over", () => {
    const steps = toSteps([
      { percent: "33.33", days: "" },
      { percent: "33.33", days: "30" },
      { percent: "33.34", days: "60" },
    ]);
    const payments = examplePayments(10_000_100, steps);
    assert.deepEqual(payments.map((p) => p.amountKobo), [3_333_000, 3_333_000, 3_334_100]);
    assert.deepEqual(payments.map((p) => p.daysAfter), [0, 30, 60]);
  });

  it("keeps a due date on its own day", () => {
    assert.match(formatDay("2026-12-01"), /1 Dec 2026|1 December 2026|Dec 1, 2026/);
  });
});
