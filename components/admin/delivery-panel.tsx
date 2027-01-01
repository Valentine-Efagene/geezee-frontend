"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DeliveryHistory } from "@/components/account/order-tracking";
import { AdminField } from "@/components/admin/admin-field";
import { DeliveryCorrection } from "@/components/admin/delivery-correction";
import { RiderLinkPanel } from "@/components/admin/rider-link-panel";
import { PhoneField } from "@/components/phone-field";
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
import { copyText } from "@/lib/copy-text";
import {
  deliveryLabel,
  isPickupStatus,
  saveDelivery,
  type DeliveryChoices,
  type DeliveryStatus,
  type DeliveryUpdate,
  type SavedDelivery,
  type Tracking,
} from "@/lib/delivery";
import { keepEdits, missingFromUpdate } from "@/lib/delivery-form";
import { focusFirstError } from "@/lib/focus-first-error";
import { formatLagosDateInput } from "@/lib/lagos-time";
import { toE164 } from "@/lib/phone";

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
  latest,
  latestChoices,
  onChanging,
}: {
  orderId: string;
  pickup: boolean;
  deliveryFeeKobo: number;
  /** What the server last said. It can change while the form is being filled in. */
  latest: Tracking | null;
  latestChoices: DeliveryChoices;
  /** Called around every save made here. */
  onChanging: () => void;
}) {
  const [delivery, setDelivery] = useState(latest);
  const [form, setForm] = useState(() => formFor(latest, latestChoices));
  const [choices, setChoices] = useState(latestChoices);
  const [seen, setSeen] = useState(latest);
  const [changedElsewhere, setChangedElsewhere] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [riderHandoffUrl, setRiderHandoffUrl] = useState<string | null>(null);

  if (latest !== seen) {
    setSeen(latest);
    if (JSON.stringify(latest) !== JSON.stringify(delivery)) {
      const before = formFor(delivery, choices);
      const after = formFor(latest, latestChoices);
      const merged = keepEdits(form, before, after, [
        after.status,
        ...latestChoices.next,
      ]);
      setChangedElsewhere(
        latest?.status !== delivery?.status &&
          JSON.stringify(merged) !== JSON.stringify(after),
      );
      setForm(merged);
      setDelivery(latest);
      setChoices(latestChoices);
      // A link made elsewhere, or no longer in use, is not the one shown here.
      if (latest?.riderLink?.issuedAt !== delivery?.riderLink?.issuedAt)
        setRiderHandoffUrl(null);
    }
  }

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
    onChanging();
    setDelivery(saved.delivery);
    setChoices(saved.choices);
    setForm(formFor(saved.delivery, saved.choices));
    setErrors({});
    setChangedElsewhere(false);
    setRiderHandoffUrl((url) =>
      saved.delivery.status === "out_for_delivery"
        ? (saved.riderHandoffUrl ?? url)
        : null,
    );
    if (saved.emailed === false) {
      toast.warning("Saved, but the customer email was not sent");
    }
    const done = saved.emailed ? "Saved and customer emailed" : "Saved";
    if (saved.riderHandoffUrl) {
      try {
        await copyText(saved.riderHandoffUrl);
        toast.success(`${done}. Rider link copied, send it to the rider.`);
      } catch {
        toast.success(`${done}. Copy the rider link and send it.`);
      }
    } else if (saved.emailed !== false) {
      toast.success(done);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const missing = missingFromUpdate(now, form, delivery?.courier?.riderPhone);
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
          riderPhone: toE164(form.riderPhone),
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
      {now === "out_for_delivery" || delivery?.riderLink?.confirmedAt ? (
        <RiderLinkPanel
          orderId={orderId}
          link={delivery?.riderLink ?? null}
          url={riderHandoffUrl}
          phone={form.riderPhone}
          onChanged={(changed) => {
            onChanging();
            setDelivery(changed.delivery);
            setRiderHandoffUrl(changed.riderHandoffUrl);
          }}
        />
      ) : null}
      {changedElsewhere ? (
        <p role="status" className="mt-3 border-l-2 border-amber-400 pl-3 text-stone-800">
          The status is now {deliveryLabel(now)}. What you typed is still here.
        </p>
      ) : null}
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
            <PhoneField
              id="delivery-riderPhone"
              label="Rider phone"
              appearance="compact"
              required={false}
              anyCountry
              value={form.riderPhone}
              error={errors.riderPhone}
              onChange={(riderPhone) => setForm((f) => ({ ...f, riderPhone }))}
            />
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
