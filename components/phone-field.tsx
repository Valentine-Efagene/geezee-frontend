"use client";

import { Input } from "@/components/ui/input";
import { formatNgPhoneDisplay, NG_PHONE_HELP } from "@/lib/phone";

type Props = {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  hint?: boolean;
  /** Auth screens use underline labels to match the rest of the form. */
  appearance?: "default" | "auth";
};

export function PhoneField({
  id,
  label = "Phone",
  value,
  onChange,
  error,
  required = true,
  disabled,
  autoComplete = "tel",
  hint = true,
  appearance = "default",
}: Props) {
  const auth = appearance === "auth";
  const shown =
    value.startsWith("+234") || value.startsWith("234")
      ? formatNgPhoneDisplay(value)
      : value;
  return (
    <div className="block text-sm">
      <label
        htmlFor={id}
        className={
          auth
            ? "text-[11px] font-medium uppercase tracking-[0.16em] text-stone-500"
            : "font-medium text-stone-800"
        }
      >
        {label}
        {required ? "" : " (optional)"}
      </label>
      {/* No +234 prefix: people type and autofill numbers with their own 0 or +234, and both are accepted. */}
      <div className={auth ? "mt-2" : "mt-1.5"}>
        <Input
          id={id}
          name="tel"
          type="tel"
          inputMode="tel"
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          value={shown}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0803 123 4567"
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-help` : undefined
          }
          edges={auth ? "line" : "soft"}
          className="rounded-none"
        />
      </div>
      {hint && !error ? (
        <p id={`${id}-help`} className="mt-1.5 text-xs text-stone-500">
          {NG_PHONE_HELP}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
