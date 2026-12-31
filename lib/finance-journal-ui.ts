import type { JournalEntry } from "./admin-finance";
import { formatKobo } from "./format.ts";

/** The order an entry is about, or null for a payout, which covers several. */
export function orderIdOf(entry: Pick<JournalEntry, "reference" | "metadata">): string | null {
  if (entry.metadata?.orderId) return entry.metadata.orderId;
  return entry.reference.match(/^(?:order-payment|payment-fee|deposit-release|cancellation-fee):([0-9a-f-]{36})$/i)?.[1] ?? null;
}

export function orderNumberFromUuid(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

export function journalKindLabel(kind: string): string {
  switch (kind) {
    case "order_payment":
      return "Payment";
    case "order_refund":
      return "Refund";
    case "paystack_fee":
      return "Paystack fee";
    case "paystack_settlement":
      return "Paystack payout";
    case "deposit_release":
      return "Paid in full";
    case "cancellation_fee":
      return "Cancellation fee";
    case "ledger_adjustment":
      return "Correction";
    default:
      return kind.replaceAll("_", " ");
  }
}

export function formatJournalLineAmount(kobo: number): string {
  if (kobo === 0) return "—";
  return formatKobo(kobo);
}

export function journalActivityTitle(entry: JournalEntry): string {
  const orderId = orderIdOf(entry);
  const label =
    entry.kind === "order_payment"
      ? "Payment received"
      : entry.kind === "paystack_settlement"
        ? "Paystack payout to your bank"
        : journalKindLabel(entry.kind);
  return orderId ? `${label} — ${orderNumberFromUuid(orderId)}` : label;
}

const moved = (entry: JournalEntry, code: string, side: "debitKobo" | "creditKobo") =>
  entry.lines.filter((l) => l.accountCode === code).reduce((sum, l) => sum + l[side], 0);

/** What moved. 0 for a correction, because no money did. */
export function journalActivityAmountKobo(entry: JournalEntry): number {
  switch (entry.kind) {
    case "order_payment":
      return moved(entry, "1100", "debitKobo");
    case "order_refund":
      // Paystack refunds are credited to clearing (1100), bank transfers to the bank (1200).
      return entry.lines.reduce((sum, l) => sum + l.creditKobo, 0);
    case "paystack_fee":
      return moved(entry, "5100", "debitKobo");
    case "paystack_settlement":
      return moved(entry, "1200", "debitKobo");
    case "deposit_release":
    case "cancellation_fee":
      return moved(entry, "2100", "debitKobo");
    default:
      return 0;
  }
}

/** What happened, in a sentence. The entry itself is never rewritten, so older ones read the same as new ones. */
export function journalSentence(entry: JournalEntry): string {
  const amount = formatKobo(journalActivityAmountKobo(entry));
  switch (entry.kind) {
    case "order_payment":
      if (moved(entry, "2100", "creditKobo") > 0) {
        return `The customer paid ${amount} towards this order. It counts as a sale once all of it is paid.`;
      }
      return `The customer paid ${amount}. Paystack holds it until it pays you.`;
    case "order_refund":
      return moved(entry, "1200", "creditKobo") > 0
        ? `${amount} went back to the customer, recorded as paid from your bank.`
        : `${amount} went back to the customer, out of the money Paystack holds for you.`;
    case "paystack_fee":
      return `Paystack kept ${amount} for taking this payment.`;
    case "paystack_settlement":
      return payoutSentence(entry, amount);
    case "deposit_release":
      return `All of this order is paid, so the ${amount} paid in parts is now a sale.`;
    case "cancellation_fee":
      return `The shop kept ${amount} when this order was cancelled.`;
    case "ledger_adjustment": {
      const toBank = moved(entry, "1200", "debitKobo");
      if (entry.reference.startsWith("refund-correction:") && toBank > 0) {
        return `This refund of ${formatKobo(toBank)} was first recorded as paid from your bank, but Paystack took it from the money it holds. This puts the record right. No money moved.`;
      }
      return entry.description ?? "";
    }
    default:
      return entry.description ?? "";
  }
}

function payoutSentence(entry: JournalEntry, amount: string): string {
  const deducted = entry.metadata?.deductionKobo ?? 0;
  const fees = moved(entry, "5100", "debitKobo");
  const paid = moved(entry, "1200", "debitKobo") > 0 ? `Paystack paid ${amount} into your bank` : "Paystack paid nothing into your bank";
  const why =
    deducted > 0
      ? `, after taking back ${formatKobo(deducted)} for refunds`
      : deducted < 0
        ? `, including ${formatKobo(-deducted)} returned from a refund that failed`
        : "";
  return `${paid}${why}.${fees > 0 ? ` It also kept ${formatKobo(fees)} in fees that were not recorded with their payments.` : ""}`;
}
