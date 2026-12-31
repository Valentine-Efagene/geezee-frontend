"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AdminField } from "@/components/admin/admin-field";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatKobo } from "@/lib/admin-finance";
import {
  cancelAsShop,
  decideCancellation,
  type AdminOrderDetail,
} from "@/lib/admin-orders";
import { focusFirstError } from "@/lib/focus-first-error";
import { formatLagosDateTime } from "@/lib/lagos-time";

/** What goes back to the customer when a paid order is cancelled. */
const leftToRefund = ({ refundCaps, cancellationTerms }: AdminOrderDetail) =>
  cancellationTerms
    ? cancellationTerms.refundKobo
    : refundCaps
      ? refundCaps.productRemainingKobo + refundCaps.shippingRemainingKobo
      : 0;

function whatHappens(order: AdminOrderDetail) {
  const left = leftToRefund(order);
  const fee = order.cancellationTerms?.feeKobo ?? 0;
  const kept = fee > 0 ? `The shop keeps a ${formatKobo(fee)} cancellation fee. ` : "";
  return left > 0
    ? `${kept}${formatKobo(left)} goes back to the customer, and the pieces go back on sale.`
    : `${kept || "It is already refunded. "}The pieces go back on sale.`;
}

/** Cancels an order that has not been sent out, without waiting for the customer to ask. */
export function CancelOrderButton({
  order,
  onCancelled,
}: {
  order: AdminOrderDetail;
  onCancelled: (order: AdminOrderDetail) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  if (!order.canCancel) return null;
  const paid = order.status !== "placed";
  const left = leftToRefund(order);

  async function cancel() {
    const missing: Record<string, string> = reason.trim()
      ? {}
      : { reason: "Say why you are cancelling it" };
    setErrors(missing);
    if (missing.reason) {
      focusFirstError(missing, "cancel-");
      return;
    }
    setSaving(true);
    try {
      onCancelled(await cancelAsShop(order.id, reason, note));
      setOpen(false);
      toast.success(paid ? "Order cancelled and refund sent" : "Order cancelled");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        Cancel order
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={paid ? "Cancel and refund this order?" : "Cancel this order?"}
        description={
          !paid
            ? "It is not paid for. Its pieces go back on sale."
            : whatHappens(order)
        }
        confirmLabel={paid && left > 0 ? "Cancel and refund" : "Cancel order"}
        cancelLabel="Back"
        confirming={saving}
        destructive
        onConfirm={cancel}
      >
        <div className="mt-4 space-y-4">
          <AdminField
            id="cancel-reason"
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
          <AdminField id="cancel-note" label="Note to customer (optional)">
            <Textarea
              className="min-h-[72px]"
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </AdminField>
        </div>
      </ConfirmDialog>
    </>
  );
}

export function CancellationPanel({
  order,
  onDecided,
}: {
  order: AdminOrderDetail;
  onDecided: (order: AdminOrderDetail) => void;
}) {
  const [asking, setAsking] = useState<"approve" | "decline" | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const { cancellation } = order;
  if (!cancellation) return null;
  const approving = asking === "approve";
  const { byShop } = cancellation;
  const open = cancellation.status === "requested";

  async function decide() {
    setSaving(true);
    try {
      onDecided(await decideCancellation(order.id, approving, note));
      setAsking(null);
      toast.success(
        approving
          ? "Order cancelled and refund sent"
          : byShop
            ? "The order goes ahead"
            : "Request declined",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-none border border-amber-300 bg-amber-50 p-4 text-sm">
      <h2 className="font-medium text-stone-900">
        {byShop
          ? open
            ? "This order is paid, but was being cancelled"
            : "Cancelled by the shop"
          : open
            ? "The customer asked to cancel this order"
            : `Cancellation ${cancellation.status}`}
      </h2>
      <p className="mt-1 text-stone-700">
        {formatLagosDateTime(cancellation.decidedAt ?? cancellation.requestedAt)}
        {cancellation.decidedBy ? ` · ${cancellation.decidedBy}` : null}
      </p>
      {cancellation.shopReason ? (
        <p className="mt-2 whitespace-pre-line text-stone-800">
          Reason: {cancellation.shopReason}
        </p>
      ) : null}
      {cancellation.reason ? (
        <p className="mt-2 whitespace-pre-line text-stone-800">
          {byShop ? "Customer’s earlier reason" : "Reason"}: {cancellation.reason}
        </p>
      ) : null}
      {cancellation.note ? (
        <p className="mt-2 whitespace-pre-line text-stone-800">
          Your note: {cancellation.note}
        </p>
      ) : null}
      {open ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setAsking("approve")}>
            {byShop ? "Refund and finish" : "Approve"}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setAsking("decline")}>
            {byShop ? "Keep the order" : "Decline"}
          </Button>
        </div>
      ) : null}
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => {
          if (!open) setAsking(null);
        }}
        title={
          approving
            ? "Cancel and refund this order?"
            : byShop
              ? "Keep this order?"
              : "Decline this request?"
        }
        description={
          approving
            ? whatHappens(order)
            : "The order goes ahead."
        }
        confirmLabel={
          approving ? "Cancel and refund" : byShop ? "Keep the order" : "Decline request"
        }
        cancelLabel="Back"
        confirming={saving}
        destructive={approving}
        onConfirm={decide}
      >
        {byShop && !approving ? null : (
          <AdminField
            id="cancellation-note"
            label="Note to customer (optional)"
            className="mt-4"
          >
            <Textarea
              className="min-h-[72px]"
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </AdminField>
        )}
      </ConfirmDialog>
    </section>
  );
}
