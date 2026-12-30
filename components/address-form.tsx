"use client";

import { useEffect, useState } from "react";
import { PhoneField } from "@/components/phone-field";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { Textarea } from "@/components/ui/textarea";
import { fetchNgCities, fetchNgStates, type GeoState } from "@/lib/checkout";
import type { CustomerAddressInput } from "@/lib/customer-shape";
import { formatApiError } from "@/lib/api-error";
import { editedPhoneError, phoneToSave } from "@/lib/phone";

export type AddressFormValue = {
  firstName: string;
  lastName: string;
  phone: string;
  whatsapp: string;
  stateCode: string;
  city: string;
  street: string;
  landmark: string;
  isDefault: boolean;
};

export function emptyAddressForm(
  prefill?: Partial<AddressFormValue>,
): AddressFormValue {
  return {
    firstName: prefill?.firstName ?? "",
    lastName: prefill?.lastName ?? "",
    phone: prefill?.phone ?? "",
    whatsapp: prefill?.whatsapp ?? "",
    stateCode: prefill?.stateCode ?? "",
    city: prefill?.city ?? "",
    street: prefill?.street ?? "",
    landmark: prefill?.landmark ?? "",
    isDefault: prefill?.isDefault ?? false,
  };
}

type Area = { stateCode: string; items: { name: string }[]; error?: string };

type Props = {
  idPrefix: string;
  value: AddressFormValue;
  onChange: (next: AddressFormValue) => void;
  disabled?: boolean;
  showDefault?: boolean;
  submitLabel?: string;
  busy?: boolean;
  onSubmit?: () => void;
  fieldErrors?: Record<string, string>;
};

/** `stored` is the address being edited, if it is not a new one. */
export function validateAddressForm(
  value: AddressFormValue,
  stored?: { phone: string; whatsapp: string | null },
): Record<string, string> {
  const next: Record<string, string> = {};
  if (!value.firstName.trim()) next.firstName = "Enter a first name";
  if (!value.lastName.trim()) next.lastName = "Enter a last name";
  const phone = editedPhoneError(value.phone, stored?.phone);
  if (phone) next.phone = phone;
  const whatsapp = editedPhoneError(value.whatsapp, stored?.whatsapp, {
    required: false,
  });
  if (whatsapp) next.whatsapp = whatsapp;
  if (!value.stateCode) next.state = "Choose a state";
  if (!value.city) next.city = "Choose an LGA";
  if (!value.street.trim()) next.street = "Enter the street address";
  return next;
}

export function addressFormToInput(
  value: AddressFormValue,
  states: GeoState[],
): CustomerAddressInput {
  const state = states.find((s) => s.code === value.stateCode);
  return {
    firstName: value.firstName.trim(),
    lastName: value.lastName.trim(),
    phone: phoneToSave(value.phone),
    whatsapp: value.whatsapp ? phoneToSave(value.whatsapp) : null,
    state: state?.name ?? value.stateCode,
    stateCode: value.stateCode,
    city: value.city,
    street: value.street.trim(),
    landmark: value.landmark.trim() || null,
    isDefault: value.isDefault,
  };
}

export function AddressForm({
  idPrefix,
  value,
  onChange,
  disabled,
  showDefault = true,
  submitLabel,
  busy,
  onSubmit,
  fieldErrors = {},
}: Props) {
  const [states, setStates] = useState<GeoState[]>([]);
  const [area, setArea] = useState<Area | null>(null);
  const cities = area?.stateCode === value.stateCode ? area.items : [];
  const citiesError =
    area?.stateCode === value.stateCode ? area.error : undefined;

  useEffect(() => {
    fetchNgStates()
      .then((r) => setStates(r.items))
      .catch(() => setStates([]));
  }, []);

  useEffect(() => {
    if (!value.stateCode) return;
    let stale = false;
    fetchNgCities(value.stateCode)
      .then((r) => {
        if (stale) return;
        setArea({
          stateCode: value.stateCode,
          items: r.items,
          error: r.items.length
            ? undefined
            : "No LGAs returned for this state. Try again later.",
        });
      })
      .catch((err) => {
        if (stale) return;
        setArea({
          stateCode: value.stateCode,
          items: [],
          error: formatApiError(
            err instanceof Error ? err.message : "",
            "Could not load LGAs for this state",
          ),
        });
      });
    return () => {
      stale = true;
    };
  }, [value.stateCode]);

  function patch(partial: Partial<AddressFormValue>) {
    onChange({ ...value, ...partial });
  }

  const form = (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id={`${idPrefix}-firstName`}
          label="First name"
          error={fieldErrors.firstName}
        >
          <Input
            id={`${idPrefix}-firstName`}
            name="given-name"
            value={value.firstName}
            disabled={disabled}
            autoComplete="given-name"
            onChange={(e) => patch({ firstName: e.target.value })}
          />
        </Field>
        <Field
          id={`${idPrefix}-lastName`}
          label="Last name"
          error={fieldErrors.lastName}
        >
          <Input
            id={`${idPrefix}-lastName`}
            name="family-name"
            value={value.lastName}
            disabled={disabled}
            autoComplete="family-name"
            onChange={(e) => patch({ lastName: e.target.value })}
          />
        </Field>
      </div>
      <PhoneField
        id={`${idPrefix}-phone`}
        label="Phone"
        value={value.phone}
        disabled={disabled}
        error={fieldErrors.phone}
        onChange={(phone) => patch({ phone })}
      />
      <PhoneField
        id={`${idPrefix}-whatsapp`}
        label="WhatsApp (optional)"
        required={false}
        value={value.whatsapp}
        disabled={disabled}
        error={fieldErrors.whatsapp}
        onChange={(whatsapp) => patch({ whatsapp })}
      />
      <Field id={`${idPrefix}-state`} label="State" error={fieldErrors.state}>
        <Select
          value={value.stateCode}
          disabled={disabled}
          onValueChange={(stateCode) => {
            if (!stateCode) return;
            patch({ stateCode, city: "" });
          }}
        >
          <SelectTrigger id={`${idPrefix}-state`}>
            <SelectValue placeholder="Select state" />
          </SelectTrigger>
          <SelectContent>
            {states.map((s) => (
              <SelectItem key={s.code} value={s.code}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field id={`${idPrefix}-city`} label="LGA" error={fieldErrors.city}>
        <Select
          value={value.city}
          disabled={disabled || !value.stateCode || Boolean(citiesError)}
          onValueChange={(city) => {
            if (!city) return;
            patch({ city });
          }}
        >
          <SelectTrigger id={`${idPrefix}-city`}>
            <SelectValue
              placeholder={
                value.stateCode ? "Select LGA" : "Choose a state first"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {cities.map((c) => (
              <SelectItem key={c.name} value={c.name}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {citiesError ? (
          <p className="mt-1.5 text-xs text-red-700" role="alert">
            {citiesError}
          </p>
        ) : null}
      </Field>
      <Field
        id={`${idPrefix}-street`}
        label="Street address"
        error={fieldErrors.street}
      >
        <Textarea
          id={`${idPrefix}-street`}
          name="street-address"
          className="min-h-[4.5rem]"
          rows={2}
          disabled={disabled}
          autoComplete="street-address"
          value={value.street}
          onChange={(e) => patch({ street: e.target.value })}
        />
      </Field>
      <Field id={`${idPrefix}-landmark`} label="Landmark (optional)">
        <Input
          id={`${idPrefix}-landmark`}
          disabled={disabled}
          value={value.landmark}
          onChange={(e) => patch({ landmark: e.target.value })}
        />
      </Field>
      {showDefault ? (
        <CheckboxField
          id={`${idPrefix}-default`}
          label="Set as default"
          checked={value.isDefault}
          disabled={disabled}
          onCheckedChange={(isDefault) => patch({ isDefault })}
        />
      ) : null}
      {submitLabel && onSubmit ? (
        <Button
          type="button"
          fullWidth
          disabled={disabled || busy}
          onClick={onSubmit}
        >
          <SpinnerButtonContent pending={Boolean(busy)} label="Saving">
            {submitLabel}
          </SpinnerButtonContent>
        </Button>
      ) : null}
    </div>
  );

  return form;
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="block text-sm">
      <label htmlFor={id} className="font-medium text-stone-800">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function useGeoStates() {
  const [states, setStates] = useState<GeoState[]>([]);
  useEffect(() => {
    fetchNgStates()
      .then((r) => setStates(r.items))
      .catch(() => setStates([]));
  }, []);
  return states;
}
