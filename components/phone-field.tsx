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
}: Props) {
  const shown =
    value.startsWith("+234") || value.startsWith("234")
      ? formatNgPhoneDisplay(value)
      : value;
  return (
    <div className="block text-sm">
      <label htmlFor={id} className="font-medium text-stone-800">
        {label}
        {required ? "" : " (optional)"}
      </label>
      <div className="mt-1.5 flex">
        <span
          className="inline-flex items-center border border-r-0 border-stone-200 bg-stone-50 px-3 text-sm text-stone-600"
          aria-hidden
        >
          +234
        </span>
        <Input
          id={id}
          name={id}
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
