/** Plain names for the ledger's accounts, for a shop owner rather than an accountant. The codes stay as they are. */
type AccountInfo = { name: string; meaning: string };

const ACCOUNTS: Record<string, AccountInfo> = {
  "1100": {
    name: "Held by Paystack",
    meaning: "Customers' payments, less fees and refunds, that Paystack has not paid into your bank yet.",
  },
  "1200": {
    name: "In your bank",
    meaning: "Paystack payouts synced so far, less any refunds paid from the bank. Not your full bank balance.",
  },
  "2100": {
    name: "Customer deposits",
    meaning: "Paid towards orders with payments left. It becomes a sale on the last payment.",
  },
  "4000": { name: "Product sales", meaning: "What customers paid for products, before refunds." },
  "4100": { name: "Delivery charges", meaning: "What customers paid for delivery, before refunds." },
  "4200": { name: "Cancellation fees", meaning: "What the shop kept from orders cancelled part way through paying." },
  "4900": { name: "Product refunds", meaning: "Product money given back to customers." },
  "4910": { name: "Delivery refunds", meaning: "Delivery money given back to customers." },
  "5100": { name: "Paystack fees", meaning: "What Paystack kept for taking payments. Refunds do not return it." },
};

const TYPES: Record<string, string> = {
  asset: "Money you have",
  liability: "Money held for customers",
  revenue: "Money collected",
  contra_revenue: "Money taken off",
};

export function accountName(code: string, stored: string): string {
  return ACCOUNTS[code]?.name ?? stored.replace(/([a-z])([A-Z])/g, "$1 $2");
}

export function accountMeaning(code: string): string {
  return ACCOUNTS[code]?.meaning ?? "";
}

export function accountTypeLabel(type: string): string {
  return TYPES[type] ?? type.replaceAll("_", " ");
}

/** Whether a journal line makes the account's balance, as the chart of accounts shows it, go up or down. */
export function lineDirection(line: { accountCode: string; debitKobo: number; creditKobo: number }): "up" | "down" {
  const collected = ["2100", "4000", "4100", "4200"].includes(line.accountCode);
  return collected === line.creditKobo > line.debitKobo ? "up" : "down";
}

/** Why a place that holds money can read below zero. Empty when it does not. */
export function belowZeroNote(code: "1100" | "1200", kobo: number): string {
  if (kobo >= 0) return "";
  return code === "1100"
    ? "Below zero because Paystack has refunded more than it is holding. It takes this out of your next payouts."
    : "Below zero because more has been refunded from the bank than the payouts synced so far.";
}
