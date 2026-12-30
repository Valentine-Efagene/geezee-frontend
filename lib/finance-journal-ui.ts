import type { JournalEntry } from "./admin-finance";
import { formatKobo } from "./admin-finance";

export function orderIdFromJournalReference(reference: string): string | null {
  const pay = reference.match(/^(?:order-payment|payment-fee):([0-9a-f-]{36})$/i);
  if (pay) return pay[1];
  return null;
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
    case "ledger_adjustment":
      return "Correction";
    default:
      return kind;
  }
}

export function formatJournalLineAmount(kobo: number): string {
  if (kobo === 0) return "—";
  return formatKobo(kobo);
}

export function journalActivityTitle(entry: JournalEntry): string {
  const orderId = orderIdFromJournalReference(entry.reference);
  if (entry.kind === "order_payment" && orderId) {
    return `Payment received — ${orderNumberFromUuid(orderId)}`;
  }
  if (entry.kind === "paystack_fee" && orderId) {
    return `Paystack fee — ${orderNumberFromUuid(orderId)}`;
  }
  if (entry.kind === "order_refund") {
    const metaOrder = entry.description?.match(/order\s+([0-9a-f]{8})/i);
    return metaOrder
      ? `Refund on ${metaOrder[1].toUpperCase()}`
      : "Refund";
  }
  if (entry.kind === "paystack_settlement") {
    return "Paystack payout to bank";
  }
  if (entry.kind === "ledger_adjustment") {
    return entry.description ?? "Correction";
  }
  return `${journalKindLabel(entry.kind)} — ${entry.reference}`;
}

export function journalActivityAmountKobo(entry: JournalEntry): number {
  if (entry.kind === "order_payment") {
    return entry.lines.reduce((s, l) => s + l.creditKobo, 0);
  }
  if (entry.kind === "order_refund") {
    // Paystack refunds are credited to clearing (1100), bank transfers to the bank (1200).
    return entry.lines.reduce((s, l) => s + l.creditKobo, 0);
  }
  if (entry.kind === "paystack_fee") {
    return entry.lines.reduce((s, l) => s + l.debitKobo, 0);
  }
  return 0;
}
