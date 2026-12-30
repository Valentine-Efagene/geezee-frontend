import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { JournalEntry } from "./admin-finance";
import { journalActivityAmountKobo, journalActivityTitle, journalSentence, orderIdOf } from "./finance-journal-ui.ts";
import { lineDirection } from "./ledger-accounts.ts";

const ORDER = "ed08076f-0000-4000-8000-000000000000";

/** Lines as "code debit credit". */
function entry(kind: string, reference: string, lines: string[], metadata: JournalEntry["metadata"] = { orderId: ORDER }): JournalEntry {
  return {
    id: reference,
    reference,
    kind,
    postedAt: "2026-12-30T12:19:00Z",
    description: "Order refund ed08076f",
    metadata,
    lines: lines.map((line) => {
      const [accountCode, debit, credit] = line.split(" ");
      return { accountCode, accountName: "", debitKobo: Number(debit), creditKobo: Number(credit) };
    }),
  };
}

describe("journal wording", () => {
  it("says where a refund came from, as it was recorded", () => {
    const paystack = entry("order_refund", "order-refund:r", ["4900 9000 0", "1100 0 9000"]);
    assert.equal(journalSentence(paystack), "₦90.00 went back to the customer, out of the money Paystack holds for you.");
    assert.equal(journalActivityTitle(paystack), "Refund — ED08076F");
    const bank = entry("order_refund", "order-refund:r", ["4900 9000 0", "1200 0 9000"]);
    assert.match(journalSentence(bank), /recorded as paid from your bank/);
  });

  it("explains a correction, and shows no amount because no money moved", () => {
    const correction = entry("ledger_adjustment", "refund-correction:r", ["1200 9000 0", "1100 0 9000"]);
    assert.match(journalSentence(correction), /refund of ₦90\.00.*No money moved\./);
    assert.equal(journalActivityAmountKobo(correction), 0);
    assert.equal(orderIdOf(correction), ORDER);
  });

  it("explains what a payout left out", () => {
    const payout = (lines: string[], deductionKobo: number) =>
      journalSentence(entry("paystack_settlement", "paystack-settlement:1", lines, { deductionKobo }));
    assert.equal(payout(["1200 10700 0", "1100 0 10700"], 0), "Paystack paid ₦107.00 into your bank.");
    assert.equal(
      payout(["1200 10700 0", "5100 300 0", "1100 0 11000"], 9000),
      "Paystack paid ₦107.00 into your bank, after taking back ₦90.00 for refunds. It also kept ₦3.00 in fees that were not recorded with their payments.",
    );
    assert.match(payout([], 9000), /^Paystack paid nothing into your bank, after taking back ₦90\.00/);
    assert.match(payout(["1200 100 0"], -9000), /including ₦90\.00 returned from a refund that failed/);
  });

  it("finds the order of entries that carry no details", () => {
    assert.equal(orderIdOf({ reference: `order-payment:${ORDER}`, metadata: null }), ORDER);
    assert.equal(orderIdOf({ reference: "paystack-settlement:77", metadata: null }), null);
  });
});

describe("lineDirection", () => {
  const line = (accountCode: string, debitKobo: number, creditKobo: number) => lineDirection({ accountCode, debitKobo, creditKobo });

  it("matches how each balance is shown", () => {
    assert.equal(line("1100", 100, 0), "up");
    assert.equal(line("1100", 0, 100), "down");
    assert.equal(line("4000", 0, 100), "up");
    assert.equal(line("4900", 100, 0), "up");
    assert.equal(line("5100", 100, 0), "up");
  });
});
