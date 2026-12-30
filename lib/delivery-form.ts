import type { DeliveryStatus, DeliveryUpdate } from "./delivery";

/** Brings a form up to date with the server, keeping what has been typed or chosen but not saved. */
export function keepEdits(
  form: DeliveryUpdate,
  before: DeliveryUpdate,
  after: DeliveryUpdate,
  allowed: DeliveryStatus[],
): DeliveryUpdate {
  const edits = Object.fromEntries(
    Object.entries(form).filter(
      ([name, value]) => value !== before[name as keyof DeliveryUpdate],
    ),
  );
  const merged: DeliveryUpdate = { ...after, ...edits };
  return allowed.includes(merged.status)
    ? merged
    : { ...merged, status: after.status };
}

/** What the form must ask for before the API will take this status. */
export function missingFromUpdate(
  before: DeliveryStatus | null,
  update: DeliveryUpdate,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (update.status === before) return errors;
  if (update.status === "out_for_delivery") {
    if (!update.riderName.trim()) errors.riderName = "Enter the rider's name";
    if (!update.riderPhone.trim()) errors.riderPhone = "Enter the rider's phone";
  } else if (
    update.status === "shipped" &&
    !update.riderName.trim() &&
    !update.company.trim()
  ) {
    errors.company = "Enter the delivery company or a rider";
  }
  const code = update.deliveryCode.trim();
  if (update.status === "delivered") {
    if (code && !/^\d{4}$/.test(code)) errors.deliveryCode = "Enter the 4-digit code";
    else if (!code && !update.reason.trim())
      errors.reason = "Enter the code, or say why there is none";
  }
  if (update.status === "failed" && !update.reason.trim())
    errors.reason = "Say why it failed";
  if (
    update.status === "returned_to_store" &&
    before !== "failed" &&
    !update.reason.trim()
  )
    errors.reason = "Say why it came back";
  return errors;
}
