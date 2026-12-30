/**
 * Nigerian phone helpers. Normalisation matches the API's OrdersService.normalizePhone:
 * strip non-digits, treat 234… as +234, 0XXXXXXXXXX (11 digits) and XXXXXXXXXX (10 digits)
 * as Nigerian, otherwise keep a leading + when the shopper typed one.
 */

export const NG_PHONE_HELP =
  "Nigerian number with +234, for example 0803 123 4567.";

export function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, "");
}

/**
 * Same rules as the API NigerianPhone.normalize:
 * +234 plus a 10-digit national number that does not start with 0.
 */
export function normalizeNgPhone(phone: string): string {
  let digits = digitsOnly(phone);
  if (digits.startsWith("2340") && digits.length === 14) digits = digits.slice(4);
  else if (digits.startsWith("234") && digits.length === 13) digits = digits.slice(3);
  else if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (digits.length !== 10 || digits.startsWith("0")) {
    return phone.trim().startsWith("+") ? `+${digitsOnly(phone)}` : phone.trim();
  }
  return `+234${digits}`;
}

/** True when the API would accept the number as Nigerian. */
export function isValidNgPhone(phone: string): boolean {
  return /^\+234[1-9]\d{9}$/.test(normalizeNgPhone(phone));
}

export function ngPhoneError(phone: string, required = true): string | null {
  const trimmed = phone.trim();
  if (!trimmed) return required ? "Enter your phone number" : null;
  if (!isValidNgPhone(trimmed)) {
    return "Enter a Nigerian phone number, for example 0803 123 4567";
  }
  return null;
}

/** Display as 0803 123 4567 when the number is Nigerian. */
export function formatNgPhoneDisplay(phone: string): string {
  const normalized = normalizeNgPhone(phone);
  const match = /^\+234(\d{3})(\d{3})(\d{4})$/.exec(normalized);
  if (!match) return phone.trim();
  return `0${match[1]} ${match[2]} ${match[3]}`;
}
