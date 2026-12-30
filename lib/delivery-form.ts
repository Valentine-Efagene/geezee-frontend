import type { DeliveryStatus, DeliveryUpdate } from "./delivery";
import { editedPhoneError } from "./phone.ts";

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

/**
 * The rider or delivery company a status needs. The API asks for the same.
 * `storedPhone` is the rider's number before the form was touched.
 */
export function riderErrors(
  status: DeliveryStatus,
  { riderName, riderPhone, company }: Pick<DeliveryUpdate, "riderName" | "riderPhone" | "company">,
  storedPhone?: string | null,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = riderName.trim();
  const phone = riderPhone.trim();
  const needsRider =
    status === "out_for_delivery" ||
    (status === "shipped" && !company.trim() && Boolean(name || phone));
  if (needsRider && !name) errors.riderName = "Enter the rider's name";
  if (needsRider && !phone) errors.riderPhone = "Enter the rider's phone";
  else {
    const problem = editedPhoneError(phone, storedPhone, { required: false, anyCountry: true });
    if (problem) errors.riderPhone = problem;
  }
  if (status === "shipped" && !name && !phone && !company.trim())
    errors.company = "Enter the delivery company or a rider";
  return errors;
}

/** What the form must ask for before the API will take this status. */
export function missingFromUpdate(
  before: DeliveryStatus | null,
  update: DeliveryUpdate,
  storedPhone?: string | null,
): Record<string, string> {
  const errors = riderErrors(update.status, update, storedPhone);
  if (update.status === before) return errors;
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
