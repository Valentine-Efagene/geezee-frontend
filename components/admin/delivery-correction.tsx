"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AdminField } from "@/components/admin/admin-field";
import { PhoneField } from "@/components/phone-field";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SwitchField } from "@/components/ui/switch-field";
import { Textarea } from "@/components/ui/textarea";
import {
  correctDelivery,
  deliveryLabel,
  type Courier,
  type DeliveryStatus,
  type SavedDelivery,
} from "@/lib/delivery";
import { riderErrors } from "@/lib/delivery-form";
import { focusFirstError } from "@/lib/focus-first-error";
import { toE164 } from "@/lib/phone";

/** Puts a wrong status right. The reason stays in the shop's history. */
export function DeliveryCorrection({
  orderId,
  statuses,
  courier,
  onSaved,
}: {
  orderId: string;
  statuses: DeliveryStatus[];
  courier: Courier | null | undefined;
  onSaved: (saved: SavedDelivery) => void;
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<DeliveryStatus | "">("");
  const [reason, setReason] = useState("");
  const [emailCustomer, setEmailCustomer] = useState(true);
  const [riderName, setRiderName] = useState("");
  const [riderPhone, setRiderPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const needsRider = status === "out_for_delivery" || status === "shipped";

  function start() {
    setStatus("");
    setReason("");
    setEmailCustomer(true);
    setRiderName(courier?.riderName ?? "");
    setRiderPhone(courier?.riderPhone ?? "");
    setErrors({});
    setOpen(true);
  }

  async function save() {
    const missing: Record<string, string> = {};
    if (!status) missing.status = "Choose the right status";
    if (needsRider)
      Object.assign(
        missing,
        // The delivery company cannot be entered here, so without one it has to be a rider.
        riderErrors(
          courier?.company ? status : "out_for_delivery",
          { riderName, riderPhone, company: courier?.company ?? "" },
          courier?.riderPhone,
        ),
      );
    if (!reason.trim()) missing.reason = "Say why you are changing it";
    setErrors(missing);
    if (!status || Object.keys(missing).length) {
      focusFirstError(missing, "correction-");
      return;
    }
    setSaving(true);
    try {
      const saved = await correctDelivery(orderId, {
        status,
        reason,
        emailCustomer,
        ...(needsRider
          ? {
              riderName,
              riderPhone: toE164(riderPhone),
              company: courier?.company ?? "",
              trackingNumber: courier?.trackingNumber ?? "",
            }
          : {}),
      });
      setOpen(false);
      onSaved(saved);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Button type="button" size="sm" variant="secondary" onClick={start}>
        Correct status
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Correct the status"
        description="For a mistake, or a customer who will collect instead."
        confirmLabel="Save correction"
        confirming={saving}
        onConfirm={save}
      >
        <div className="mt-4 space-y-4">
          <AdminField id="correction-status" label="Right status" error={errors.status}>
            <CorrectionStatus status={status} statuses={statuses} onChange={setStatus} />
          </AdminField>
          {needsRider ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField
                id="correction-riderName"
                label="Rider name"
                error={errors.riderName}
              >
                <Input
                  maxLength={200}
                  value={riderName}
                  onChange={(e) => setRiderName(e.target.value)}
                />
              </AdminField>
              <PhoneField
                id="correction-riderPhone"
                label="Rider phone"
                appearance="compact"
                required={false}
                anyCountry
                value={riderPhone}
                error={errors.riderPhone}
                onChange={setRiderPhone}
              />
            </div>
          ) : null}
          <AdminField
            id="correction-reason"
            label="Reason"
            hint="Only the shop sees this."
            error={errors.reason}
          >
            <Textarea
              className="min-h-[72px]"
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </AdminField>
          <SwitchField
            label="Email the customer"
            checked={emailCustomer}
            onCheckedChange={setEmailCustomer}
          />
        </div>
      </ConfirmDialog>
    </>
  );
}

function CorrectionStatus({
  status,
  statuses,
  onChange,
  ...field
}: {
  status: DeliveryStatus | "";
  statuses: DeliveryStatus[];
  onChange: (status: DeliveryStatus) => void;
  id?: string;
}) {
  return (
    <Select value={status} onValueChange={(v) => onChange(v as DeliveryStatus)}>
      <SelectTrigger {...field}>
        <SelectValue placeholder="Choose" />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((s) => (
          <SelectItem key={s} value={s}>
            {deliveryLabel(s)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
