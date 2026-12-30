"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";
import { Icon } from "@/components/icons/icon";
import { Input } from "@/components/ui/input";
import { NIGERIA, PHONE_COUNTRIES } from "@/lib/calling-codes";
import { cn } from "@/lib/cn";
import {
  changePhoneCountry,
  editPhone,
  phoneDisplay,
  phoneError,
} from "@/lib/phone";

/** Matches the labels of the form the field sits in. */
const LOOKS = {
  default: { label: "font-medium text-stone-800", gap: "mt-1.5" },
  /** Underlined, for sign-up. */
  auth: {
    label: "text-[11px] font-medium uppercase tracking-[0.16em] text-stone-500",
    gap: "mt-2",
  },
  compact: { label: "block font-medium", gap: "mt-1" },
  quiet: { label: "block text-stone-600", gap: "mt-1" },
};

type Props = {
  id: string;
  label?: string;
  /** What was last given to `onChange`, or a stored number in any form. */
  value: string;
  /** Gets E.164, incomplete while they are still typing, or "" when empty. */
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  /** Lets them pick another country. Without it only Nigerian numbers are taken. */
  anyCountry?: boolean;
  enterKeyHint?: "go";
  appearance?: keyof typeof LOOKS;
};

export function PhoneField({
  id,
  label = "Phone",
  value,
  onChange,
  error,
  required = true,
  disabled,
  anyCountry = false,
  enterKeyHint,
  appearance = "default",
}: Props) {
  const line = appearance === "auth";
  const look = LOOKS[appearance];
  /** Which country an empty field is for. A number says so itself. */
  const [picked, setPicked] = useState(NIGERIA);
  const display = phoneDisplay(value);
  // Shared codes, such as +1, keep the country that was picked.
  const country =
    !display.country || display.country.code === picked.code
      ? anyCountry
        ? picked
        : NIGERIA
      : display.country;

  function take(
    input: HTMLInputElement,
    change: { before: string; text: string; caret: number; inputType?: string },
  ) {
    const next = editPhone(change, country, anyCountry);
    // Set here, before React does, so that the caret is not sent to the end.
    input.value = next.text;
    if (document.activeElement === input)
      input.setSelectionRange(next.caret, next.caret);
    if (next.country && next.country.code !== picked.code)
      setPicked(next.country);
    if (next.value !== value) onChange(next.value);
  }

  function onPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text");
    const change = { before: "", text, caret: text.length };
    // A whole number replaces what is there. Part of one goes in at the caret as usual.
    const whole = editPhone(change, country, anyCountry).value;
    if (phoneError(whole, { anyCountry: true })) return;
    e.preventDefault();
    take(e.currentTarget, change);
  }

  return (
    <div className="block text-sm">
      <label id={`${id}-label`} htmlFor={id} className={look.label}>
        {label}
      </label>
      <div className={cn("flex", look.gap)}>
        <span
          className={cn(
            "relative flex shrink-0 items-center gap-1 whitespace-nowrap border-stone-200 text-base text-stone-600 md:text-sm",
            line
              ? "border-b border-stone-300 pr-3"
              : "border border-r-0 bg-stone-50 px-3",
            anyCountry &&
              "has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-stone-500",
            disabled && "opacity-50",
          )}
        >
          <span id={`${id}-code`}>+{country.code}</span>
          {anyCountry ? (
            <>
              <Icon icon={ChevronDown} className="size-4 text-stone-500" />
              <CountrySelect
                describedBy={`${id}-label`}
                iso={country.iso}
                disabled={disabled}
                onChange={(next) => {
                  setPicked(next);
                  onChange(changePhoneCountry(value, next));
                }}
              />
            </>
          ) : null}
        </span>
        <Input
          id={id}
          name="tel"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          enterKeyHint={enterKeyHint}
          required={required}
          disabled={disabled}
          value={display.text}
          onPaste={onPaste}
          onChange={(e) => {
            const input = e.currentTarget;
            take(input, {
              before: display.text,
              text: input.value,
              caret: input.selectionStart ?? input.value.length,
              inputType: (e.nativeEvent as InputEvent).inputType,
            });
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-code ${id}-error` : `${id}-code`}
          edges={line ? "line" : "soft"}
          className="min-w-0 flex-1"
        />
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          className={cn("text-xs text-red-700", look.gap)}
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

const noSubscription = () => () => {};

/** Invisible over the code, so that phones and keyboards get their own country list. */
function CountrySelect({
  iso,
  describedBy,
  disabled,
  onChange,
}: {
  iso: string;
  describedBy: string;
  disabled?: boolean;
  onChange: (country: typeof NIGERIA) => void;
}) {
  // Names come from the browser, and the server's can differ.
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const options = useMemo(() => {
    if (!inBrowser) return [{ ...NIGERIA, name: "Nigeria" }];
    const names = new Intl.DisplayNames("en", { type: "region" });
    return PHONE_COUNTRIES.map((c) => ({ ...c, name: names.of(c.iso) ?? c.iso })).sort(
      (a, b) =>
        Number(b.iso === NIGERIA.iso) - Number(a.iso === NIGERIA.iso) ||
        a.name.localeCompare(b.name),
    );
  }, [inBrowser]);
  return (
    <select
      aria-label="Country code"
      aria-describedby={describedBy}
      className="absolute inset-0 w-full cursor-pointer text-base text-stone-900 opacity-0 disabled:cursor-not-allowed"
      value={iso}
      disabled={disabled}
      onChange={(e) =>
        onChange(PHONE_COUNTRIES.find((c) => c.iso === e.target.value)!)
      }
    >
      {options.map((c) => (
        <option key={c.iso} value={c.iso}>
          {c.name} (+{c.code})
        </option>
      ))}
    </select>
  );
}
