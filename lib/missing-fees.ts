/** Said wherever a figure is too high because some fees are not in the books. */
export function missingFeesNote(payments: number): string {
  if (!payments) return "";
  return `Fees on ${payments} payment${payments === 1 ? " are" : "s are"} not included yet. Sync Paystack settlements to get them.`;
}
