import {
  countryByDigits,
  KEEPS_ZERO,
  nationalLengths,
  NIGERIA,
  type PhoneCountry,
} from "./calling-codes.ts";

/**
 * Phone numbers are kept and sent as E.164 (+2348031234567). Older stored ones can be in any
 * form, so everything here reads those too. For Nigerian numbers the rules match the API's NigerianPhone.
 */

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

/** Display as 0803 123 4567 when the number is Nigerian. */
export function formatNgPhoneDisplay(phone: string): string {
  const normalized = normalizeNgPhone(phone);
  const match = /^\+234(\d{3})(\d{3})(\d{4})$/.exec(normalized);
  if (!match) return phone.trim();
  return `0${match[1]} ${match[2]} ${match[3]}`;
}

/** `country` is null until a typed + is followed by a whole calling code. */
type ParsedPhone = { country: PhoneCountry | null; national: string };

/** The digits after the calling code, without a second code or the 0 dialled inside the country. */
function nationalDigits(digits: string, { code }: PhoneCountry): string {
  const longest = nationalLengths(code)[1];
  let national = digits;
  if (national.length > longest && national.startsWith(code))
    national = national.slice(code.length);
  // A 0 on its own stays, so that typing one is not ignored.
  return KEEPS_ZERO.includes(code) ? national : national.replace(/^0+(?=\d)/, "");
}

/** Reads a number in any common form. `country` is used when the text does not say. */
function parse(text: string, country: PhoneCountry): ParsedPhone {
  // Pasting next to what is there already leaves the new number after its +.
  const plus = text.lastIndexOf("+");
  const digits = digitsOnly(plus < 0 ? text : text.slice(plus));
  const international =
    plus >= 0 ? digits : /^00[1-9]\d{6}/.test(digits) ? digits.slice(2) : null;
  if (international === null)
    return { country, national: nationalDigits(digits, country) };
  const named = countryByDigits(international);
  return named
    ? { country: named, national: nationalDigits(international.slice(named.code.length), named) }
    : { country: null, national: international };
}

/** Reads a form's value: what a phone field last gave, or a number stored earlier. */
function parseValue(value: string): ParsedPhone {
  const digits = digitsOnly(value);
  // Stored with its country code but no +.
  if (!value.includes("+") && /^[1-9]\d{10}/.test(digits) && !isValidNgPhone(value)) {
    const named = countryByDigits(digits);
    if (named) return parse(`+${digits}`, named);
  }
  return parse(value, NIGERIA);
}

function group(digits: string): string {
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)]
    .filter(Boolean)
    .join(" ");
}

function toValue({ country, national }: ParsedPhone): string {
  if (!country) return `+${national}`;
  return national ? `+${country.code}${national}` : "";
}

/** What a phone field shows for a value. No country means there is nothing in the value to tell. */
export function phoneDisplay(value: string): { country: PhoneCountry | null; text: string } {
  const { country, national } = parseValue(value);
  if (!value.trim()) return { country: null, text: "" };
  if (!country) return { country, text: `+${national}` };
  // An old number that is not one number is shown as it was stored.
  if (!national || national.length > nationalLengths(country.code)[1])
    return { country: null, text: value.trim() };
  return { country, text: group(national) };
}

export type PhoneEdit = { value: string; text: string; caret: number; country: PhoneCountry | null };

/**
 * What a phone field becomes after its text changed.
 * `anyCountry` is false where only Nigerian numbers are taken.
 */
export function editPhone(
  { before, text, caret, inputType }: { before: string; text: string; caret: number; inputType?: string },
  shown: PhoneCountry,
  anyCountry: boolean,
): PhoneEdit {
  let typed = text;
  let at = caret;
  const shorter = text.length === before.length - 1;
  if (shorter && digitsOnly(text) === digitsOnly(before) && !before.includes("+")) {
    // Only a space was deleted. Take the digit on that side of it instead.
    if (inputType === "deleteContentBackward") {
      typed = text.slice(0, Math.max(0, at - 1)) + text.slice(at);
      at = Math.max(0, at - 1);
    } else if (inputType === "deleteContentForward") {
      typed = text.slice(0, at) + text.slice(at + 1);
    }
  }
  // An old foreign number in a Nigerian-only field is being replaced.
  const startsAgain = !anyCountry && (typed.startsWith("0") || digitsOnly(typed).length <= 1);
  const parsed = parse(typed, startsAgain ? NIGERIA : shown);
  const { country } = parsed;
  if (country) {
    const longest = nationalLengths(country.code)[1];
    if (parsed.national.length > longest) {
      const was = digitsOnly(before);
      // One digit too many is ignored wherever it is typed, so it does not push the last one out.
      if (was.length === longest && digitsOnly(typed).length === longest + 1) {
        return { value: toValue({ country, national: was }), text: before, caret: Math.max(0, at - 1), country };
      }
      parsed.national = parsed.national.slice(0, longest);
    }
  } else {
    parsed.national = parsed.national.slice(0, 15);
  }
  const next = country ? group(parsed.national) : `+${parsed.national}`;
  // Counted from the right, because what is taken off is on the left.
  const after = digitsOnly(typed.slice(at)).length;
  return { value: toValue(parsed), text: next, caret: caretBefore(next, after), country };
}

/** The place in the text with this many digits after it, next to the digit on its left. */
function caretBefore(text: string, digitsAfter: number): number {
  let at = text.length;
  for (let left = digitsAfter; left > 0 && at > 0; at--) {
    if (/\d/.test(text[at - 1]!)) left--;
  }
  while (at > 0 && text[at - 1] === " ") at--;
  return at;
}

/** The value for the same digits in another country. */
export function changePhoneCountry(value: string, country: PhoneCountry): string {
  const { country: from, national } = parseValue(value);
  if (!from) return "";
  return toValue({ country, national: national.slice(0, nationalLengths(country.code)[1]) });
}

function isComplete({ country, national }: ParsedPhone): boolean {
  if (!country) return false;
  const [shortest, longest] = nationalLengths(country.code);
  return (
    national.length >= shortest &&
    national.length <= longest &&
    (KEEPS_ZERO.includes(country.code) || !national.startsWith("0"))
  );
}

/** E.164 for a complete number. Anything else is returned as it was. */
export function toE164(phone: string): string {
  const parsed = parseValue(phone);
  return isComplete(parsed) ? toValue(parsed) : phone.trim();
}

type PhoneRules = {
  required?: boolean;
  /** Takes numbers from outside Nigeria. */
  anyCountry?: boolean;
};

/** What is wrong with a number, or null. */
export function phoneError(
  phone: string,
  { required = true, anyCountry = false }: PhoneRules = {},
): string | null {
  if (!phone.trim()) return required ? "Enter your phone number" : null;
  const parsed = parseValue(phone);
  if (!anyCountry && parsed.country && parsed.country.code !== NIGERIA.code)
    return "Enter a Nigerian phone number";
  return isComplete(parsed) ? null : "Enter a complete phone number";
}
/** Like `phoneError`, but an old stored number that was not touched does not stop the rest from being saved. */
export function editedPhoneError(
  phone: string,
  stored: string | null | undefined,
  rules?: PhoneRules,
): string | null {
  return phone && phone === stored ? null : phoneError(phone, rules);
}

/** What to save after `editedPhoneError` passed. Undefined leaves an old stored number alone. */
export function phoneToSave(phone: string, rules?: PhoneRules): string | undefined {
  return phoneError(phone, { ...rules, required: false }) ? undefined : toE164(phone);
}
