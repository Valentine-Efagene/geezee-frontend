"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DeliveryHistory } from "@/components/account/order-tracking";
import { AdminField } from "@/components/admin/admin-field";
import { DeliveryCorrection } from "@/components/admin/delivery-correction";
import { Button } from "@/components/ui/button";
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
import { formatKobo } from "@/lib/admin-finance";
import {
  deliveryLabel,
  isPickupStatus,
  riderHandoffWhatsAppUrl,
  saveDelivery,
  type DeliveryChoices,
  type DeliveryStatus,
  type DeliveryUpdate,
  type SavedDelivery,
  type Tracking,
} from "@/lib/delivery";
import { missingFromUpdate } from "@/lib/delivery-form";
import { focusFirstError } from "@/lib/focus-first-error";
import { formatLagosDateInput } from "@/lib/lagos-time";

function formFor(
  delivery: Tracking | null,
  choices: DeliveryChoices,
): DeliveryUpdate {
  return {
    status: delivery?.status ?? choices.next[0] ?? "preparing",
    riderName: delivery?.courier?.riderName ?? "",
    riderPhone: delivery?.courier?.riderPhone ?? "",
    company: delivery?.courier?.company ?? "",
    trackingNumber: delivery?.courier?.trackingNumber ?? "",
    note: "",
    reason: "",
    deliveryCode: "",
    retryOn: "",
  };
}

export function DeliveryPanel({
  orderId,
  pickup,
  deliveryFeeKobo,
  initial,
  initialChoices,
}: {
  orderId: string;
  pickup: boolean;
  deliveryFeeKobo: number;
  initial: Tracking | null;
  initialChoices: DeliveryChoices;
}) {
  const [delivery, setDelivery] = useState(initial);
  const [form, setForm] = useState(() => formFor(initial, initialChoices));
  const [choices, setChoices] = useState(initialChoices);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [riderHandoffUrl, setRiderHandoffUrl] = useState<string | null>(null);
  const now = delivery?.status ?? null;
  // The status it already has stays in the list, for changing the rider or adding a note.
  const statuses = now ? [now, ...choices.next] : choices.next;
  const changing = form.status !== now;
  const canEnterCode = now === "out_for_delivery" && form.status === "delivered";
  const needsReason =
    changing &&
    ["delivered", "failed", "returned_to_store"].includes(form.status);
  const collecting = pickup || isPickupStatus(form.status);
  const willEmail = changing || form.note.trim() !== "";

  function field(name: Exclude<keyof DeliveryUpdate, "status">) {
    return {
      value: form[name],
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        const { value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
      },
    };
  }

  async function show(saved: SavedDelivery) {
    setDelivery(saved.delivery);
    setChoices(saved.choices);
    setForm(formFor(saved.delivery, saved.choices));
    setErrors({});
    setRiderHandoffUrl((url) =>
      saved.delivery.status === "out_for_delivery"
        ? (saved.riderHandoffUrl ?? url)
        : null,
    );
    if (saved.emailed === false) {
      toast.warning("Saved, but the customer email was not sent");
    }
    if (saved.riderHandoffUrl) {
      try {
        await navigator.clipboard.writeText(saved.riderHandoffUrl);
        toast.success("Saved and rider link copied. Send it to the rider.");
      } catch {
        toast.success("Saved. Copy the rider link below and send it.");
      }
    } else if (saved.emailed !== false) {
      toast.success(saved.emailed ? "Saved and customer emailed" : "Saved");
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const missing = missingFromUpdate(now, form);
    setErrors(missing);
    if (Object.keys(missing).length) {
      focusFirstError(missing, "delivery-");
      return;
    }
    setSaving(true);
    try {
      await show(
        await saveDelivery(orderId, {
          ...form,
          reason: needsReason ? form.reason : "",
          deliveryCode: canEnterCode ? form.deliveryCode : "",
          retryOn: form.status === "failed" ? form.retryOn : "",
        }),
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-none border border-stone-200 bg-white p-4 text-sm">
      <h2 className="font-medium text-stone-900">
        {pickup ? "Pickup" : "Delivery"}
      </h2>
      <form className="mt-3 grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
        <div className="sm:col-span-2">
          <label htmlFor="delivery-status" className="font-medium">
            Status
          </label>
          <Select
            value={form.status}
            onValueChange={(status) =>
              setForm((f) => ({ ...f, status: status as DeliveryStatus }))
            }
          >
            <SelectTrigger id="delivery-status" className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statuses.map((s) => (
                <SelectItem key={s} value={s}>
                  {deliveryLabel(s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {collecting && deliveryFeeKobo > 0 ? (
            <p className="mt-1 text-xs text-stone-500">
              They paid {formatKobo(deliveryFeeKobo)} for delivery. It is not
              refunded automatically.
            </p>
          ) : null}
        </div>
        {collecting ? null : (
          <>
            <AdminField id="delivery-riderName" label="Rider name" error={errors.riderName}>
              <Input {...field("riderName")} maxLength={200} />
            </AdminField>
            <AdminField
              id="delivery-riderPhone"
              label="Rider phone"
              error={errors.riderPhone}
            >
              <Input {...field("riderPhone")} type="tel" maxLength={32} />
            </AdminField>
            <AdminField
              id="delivery-company"
              label="Delivery company (optional)"
              error={errors.company}
            >
              <Input {...field("company")} maxLength={200} />
            </AdminField>
            <AdminField id="delivery-trackingNumber" label="Tracking number (optional)">
              <Input {...field("trackingNumber")} maxLength={100} />
            </AdminField>
          </>
        )}
        {canEnterCode ? (
          <AdminField
            id="delivery-deliveryCode"
            label="Customer's delivery code"
            hint="Leave empty if they cannot give it."
            error={errors.deliveryCode}
          >
            <Input
              {...field("deliveryCode")}
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
            />
          </AdminField>
        ) : null}
        {form.status === "failed" && changing ? (
          <AdminField id="delivery-retryOn" label="Next try (optional)">
            <Input
              {...field("retryOn")}
              type="date"
              min={formatLagosDateInput()}
            />
          </AdminField>
        ) : null}
        {needsReason && !(canEnterCode && form.deliveryCode.trim()) ? (
          <AdminField
            id="delivery-reason"
            label={
              form.status === "delivered"
                ? "Reason there is no code"
                : form.status === "returned_to_store" && now === "failed"
                  ? "Reason (optional)"
                  : "Reason"
            }
            hint="Only the shop sees this."
            error={errors.reason}
            className="sm:col-span-2"
          >
            <Textarea {...field("reason")} className="min-h-[72px]" maxLength={500} />
          </AdminField>
        ) : null}
        <AdminField
          id="delivery-note"
          label="Note to customer (optional)"
          className="sm:col-span-2"
        >
          <Textarea {...field("note")} className="min-h-[72px]" maxLength={500} />
        </AdminField>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <Button type="submit" disabled={saving}>
            <SpinnerButtonContent pending={saving} label="Saving">
              {willEmail ? "Save and email customer" : "Save"}
            </SpinnerButtonContent>
          </Button>
          {choices.corrections.length ? (
            <DeliveryCorrection
              orderId={orderId}
              statuses={choices.corrections}
              courier={delivery?.courier}
              onSaved={(saved) => void show(saved)}
            />
          ) : null}
        </div>
      </form>
      {riderHandoffUrl ? (
        <div className="mt-4 rounded-none border border-dashed border-stone-300 bg-stone-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-600">
            Rider confirmation link
          </p>
          <p className="mt-1 text-sm text-stone-700">
            Geezee does not text the rider. Send this link yourself (WhatsApp, SMS,
            call, etc.). They open it on any phone and enter the customer&apos;s
            delivery code.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              readOnly
              aria-label="Rider confirmation link"
              value={riderHandoffUrl}
              className="font-mono text-xs"
              onFocus={(e) => e.target.select()}
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                void navigator.clipboard.writeText(riderHandoffUrl);
                toast.success("Link copied");
              }}
            >
              Copy link
            </Button>
            {riderHandoffWhatsAppUrl(form.riderPhone, riderHandoffUrl) ? (
              <a
                className="inline-flex h-9 items-center justify-center rounded-none border border-stone-300 bg-white px-3 text-sm font-medium text-stone-800 hover:bg-stone-50"
                href={
                  riderHandoffWhatsAppUrl(form.riderPhone, riderHandoffUrl) ??
                  riderHandoffUrl
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                Open WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
      {delivery?.events.length ? (
        <div className="mt-6 border-t border-stone-100 pt-4">
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wide text-stone-500">
            History
          </h3>
          <DeliveryHistory events={delivery.events} />
        </div>
      ) : null}
    </section>
  );
}
