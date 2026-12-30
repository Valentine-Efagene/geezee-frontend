"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DeliveryHistory } from "@/components/account/order-tracking";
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
  DELIVERY_STATUSES,
  isPickupStatus,
  riderHandoffWhatsAppUrl,
  saveDelivery,
  type DeliveryStatus,
  type DeliveryUpdate,
  type Tracking,
} from "@/lib/delivery";

function formFor(delivery: Tracking | null): DeliveryUpdate {
  return {
    status: delivery?.status ?? "preparing",
    riderName: delivery?.courier?.riderName ?? "",
    riderPhone: delivery?.courier?.riderPhone ?? "",
    company: delivery?.courier?.company ?? "",
    trackingNumber: delivery?.courier?.trackingNumber ?? "",
    note: "",
  };
}

export function DeliveryPanel({
  orderId,
  pickup,
  deliveryFeeKobo,
  initial,
}: {
  orderId: string;
  pickup: boolean;
  deliveryFeeKobo: number;
  initial: Tracking | null;
}) {
  const [delivery, setDelivery] = useState(initial);
  const [form, setForm] = useState(() => formFor(initial));
  const [saving, setSaving] = useState(false);
  const [riderHandoffUrl, setRiderHandoffUrl] = useState<string | null>(null);
  // Someone who paid for delivery may still collect, but a pickup order has no address to send it to.
  const statuses = DELIVERY_STATUSES.filter(
    (s) => !pickup || s.value === "preparing" || isPickupStatus(s.value),
  );
  const collecting = pickup || isPickupStatus(form.status);
  const willEmail =
    form.status !== delivery?.status || form.note.trim() !== "";

  function field(name: Exclude<keyof DeliveryUpdate, "status">) {
    return {
      id: `delivery-${name}`,
      value: form[name],
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        const { value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
      },
    };
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await saveDelivery(orderId, form);
      setDelivery(saved.delivery);
      setForm(formFor(saved.delivery));
      if (saved.riderHandoffUrl) {
        setRiderHandoffUrl(saved.riderHandoffUrl);
        try {
          await navigator.clipboard.writeText(saved.riderHandoffUrl);
          toast.success("Saved — rider link copied. Send it to the rider on WhatsApp or any channel.");
        } catch {
          toast.success("Saved — copy the rider link below and send it off-platform.");
        }
      } else if (saved.emailed === false) {
        toast.warning("Saved, but the customer email was not sent");
      } else {
        toast.success(saved.emailed ? "Saved and customer emailed" : "Saved");
      }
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
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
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
            <div>
              <label htmlFor="delivery-riderName" className="font-medium">
                Rider name
              </label>
              <Input {...field("riderName")} className="mt-1" maxLength={200} />
            </div>
            <div>
              <label htmlFor="delivery-riderPhone" className="font-medium">
                Rider phone
              </label>
              <Input
                {...field("riderPhone")}
                className="mt-1"
                type="tel"
                maxLength={32}
              />
            </div>
            <div>
              <label htmlFor="delivery-company" className="font-medium">
                Delivery company (optional)
              </label>
              <Input {...field("company")} className="mt-1" maxLength={200} />
            </div>
            <div>
              <label htmlFor="delivery-trackingNumber" className="font-medium">
                Tracking number (optional)
              </label>
              <Input {...field("trackingNumber")} className="mt-1" maxLength={100} />
            </div>
          </>
        )}
        <div className="sm:col-span-2">
          <label htmlFor="delivery-note" className="font-medium">
            Note to customer (optional)
          </label>
          <Textarea
            {...field("note")}
            className="mt-1 min-h-[72px]"
            maxLength={500}
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={saving}>
            <SpinnerButtonContent pending={saving} label="Saving">
              {willEmail ? "Save and email customer" : "Save"}
            </SpinnerButtonContent>
          </Button>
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
