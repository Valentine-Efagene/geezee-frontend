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
      if (saved.emailed === false) {
        toast.warning("Saved, but the customer email was not sent");
      } else {
        toast.success(
          saved.emailed ? "Saved and customer emailed" : "Saved",
        );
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
