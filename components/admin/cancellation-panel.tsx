"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatKobo } from "@/lib/admin-finance";
import { decideCancellation, type AdminOrderDetail } from "@/lib/admin-orders";
import { formatLagosDateTime } from "@/lib/lagos-time";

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
  const { cancellation, refundCaps } = order;
  if (!cancellation) return null;
  const approving = asking === "approve";
  const left = refundCaps
    ? refundCaps.productRemainingKobo + refundCaps.shippingRemainingKobo
    : 0;

  async function decide() {
    setSaving(true);
    try {
      onDecided(await decideCancellation(order.id, approving, note));
      setAsking(null);
      toast.success(approving ? "Order cancelled and refund sent" : "Request declined");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-none border border-amber-300 bg-amber-50 p-4 text-sm">
      <h2 className="font-medium text-stone-900">
        {cancellation.status === "requested"
          ? "The customer asked to cancel this order"
          : `Cancellation ${cancellation.status}`}
      </h2>
      <p className="mt-1 text-stone-700">
        {formatLagosDateTime(cancellation.decidedAt ?? cancellation.requestedAt)}
      </p>
      {cancellation.reason ? (
        <p className="mt-2 whitespace-pre-line text-stone-800">
          Reason: {cancellation.reason}
        </p>
      ) : null}
      {cancellation.note ? (
        <p className="mt-2 whitespace-pre-line text-stone-800">
          Your note: {cancellation.note}
        </p>
      ) : null}
      {cancellation.status === "requested" ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setAsking("approve")}>
            Approve
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setAsking("decline")}>
            Decline
          </Button>
        </div>
      ) : null}
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => {
          if (!open) setAsking(null);
        }}
        title={approving ? "Cancel and refund this order?" : "Decline this request?"}
        description={
          approving
            ? `${formatKobo(left)} goes back to the customer, and the pieces go back on sale.`
            : "The order goes ahead."
        }
        confirmLabel={approving ? "Cancel and refund" : "Decline request"}
        cancelLabel="Back"
        confirming={saving}
        destructive={approving}
        onConfirm={decide}
      >
        <div className="mt-4">
          <label htmlFor="cancellation-note" className="block text-sm font-medium">
            Note to customer (optional)
          </label>
          <Textarea
            id="cancellation-note"
            className="mt-1 min-h-[72px]"
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </ConfirmDialog>
    </section>
  );
}
