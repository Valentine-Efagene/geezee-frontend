"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { Textarea } from "@/components/ui/textarea";
import { formatNgn } from "@/lib/format";
import { formatLagosShort } from "@/lib/lagos-time";
import {
  cancelOrder,
  downloadReceipt,
  fetchReceipt,
  printReceipt,
  resumePayment,
} from "@/lib/order-actions";
import { cancellationMessage, type Cancellation } from "@/lib/order-status";
import type { BuyerActions, CustomerOrder } from "@/lib/orders";
import { formatPercent, type OrderPlan } from "@/lib/payment-plans";

type Busy = "pay" | "payAll" | "cancel" | "download" | "print";

/** What the buyer can do with an order: pay for it, cancel it, or keep a receipt. */
export function OrderActions({
  order,
  token = "",
  onChange,
}: {
  order: {
    status: CustomerOrder["status"];
    actions?: BuyerActions | null;
    cancellation?: Cancellation | null;
    refundedKobo?: number;
    plan?: OrderPlan | null;
  };
  /** From checkout. A signed-in owner needs none. */
  token?: string;
  onChange: (order: CustomerOrder) => void;
}) {
  const [busy, setBusy] = useState<Busy | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");
  const { actions, cancellation, plan } = order;
  const message = cancellationMessage(order);

  async function run(kind: Busy, work: (orderId: string) => Promise<void>) {
    if (!actions) return;
    setBusy(kind);
    try {
      await work(actions.orderId);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong. Try again.",
      );
    }
    setBusy(null);
  }

  const onCancel = () =>
    run("cancel", async (id) => {
      const changed = await cancelOrder(id, token, reason);
      setConfirming(false);
      toast.success(
        changed.status === "cancelled" ? "Order cancelled" : "Request sent",
      );
      onChange(changed);
    });

  const asks = actions?.cancel === "request";
  const partPaid = order.status === "part_paid";
  const next = plan?.canPay ? plan.nextAmountKobo : null;
  const payable = Boolean(actions?.payBefore || (partPaid && next));
  const pay = (kind: "pay" | "payAll") =>
    run(kind, (id) =>
      resumePayment(id, token, {
        payAll: kind === "payAll",
        paidKobo: plan?.paidKobo,
      }),
    );
  if (!message && !actions?.cancel && !actions?.receipt && !payable) return null;

  return (
    <div className="space-y-4 text-sm">
      {message ? (
        <div role="status" className="border-l-2 border-stone-300 pl-3 text-stone-800">
          <p>{message}</p>
          {cancellation?.note ? (
            <p className="mt-1 whitespace-pre-line text-stone-600">
              {cancellation.note}
            </p>
          ) : null}
        </div>
      ) : null}
      {actions?.payBefore ? (
        <p className="text-stone-700">
          Pay by {formatLagosShort(actions.payBefore)}, or this order is cancelled.
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {actions && payable ? (
          <Button disabled={busy !== null} onClick={() => pay("pay")}>
            <SpinnerButtonContent pending={busy === "pay"} label="Opening Paystack">
              {next ? `Pay ${formatNgn(next)}` : "Pay now"}
            </SpinnerButtonContent>
          </Button>
        ) : null}
        {actions && payable && plan && next && next < plan.outstandingKobo ? (
          <Button
            variant="secondary"
            disabled={busy !== null}
            onClick={() => pay("payAll")}
          >
            <SpinnerButtonContent pending={busy === "payAll"} label="Opening Paystack">
              Pay all {formatNgn(plan.outstandingKobo)}
            </SpinnerButtonContent>
          </Button>
        ) : null}
        {actions?.receipt ? (
          <>
            <Button
              variant="secondary"
              disabled={busy !== null}
              onClick={() =>
                run("download", async (id) =>
                  downloadReceipt(await fetchReceipt(id, token)),
                )
              }
            >
              <SpinnerButtonContent pending={busy === "download"} label="Getting your receipt">
                Download receipt
              </SpinnerButtonContent>
            </Button>
            <Button
              variant="secondary"
              disabled={busy !== null}
              onClick={() =>
                run("print", async (id) =>
                  printReceipt(await fetchReceipt(id, token)),
                )
              }
            >
              <SpinnerButtonContent pending={busy === "print"} label="Getting your receipt">
                Print or save as PDF
              </SpinnerButtonContent>
            </Button>
          </>
        ) : null}
        {actions?.cancel ? (
          <Button
            variant="ghost"
            disabled={busy !== null}
            onClick={() => setConfirming(true)}
          >
            Cancel order
          </Button>
        ) : null}
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={asks ? "Ask to cancel this order?" : "Cancel this order?"}
        description={
          asks
            ? `We check each request before refunding you, and email you our answer.${
                partPaid && plan?.feeBps
                  ? ` Your payment plan lets us keep ${formatPercent(plan.feeBps)} of what you have paid.`
                  : ""
              }`
            : "Your pieces go back on sale."
        }
        confirmLabel={asks ? "Send request" : "Cancel order"}
        cancelLabel="Keep order"
        confirming={busy === "cancel"}
        destructive
        onConfirm={onCancel}
      >
        {asks ? (
          <div className="mt-4">
            <label htmlFor="cancel-reason" className="block text-sm font-medium">
              Reason (optional)
            </label>
            <Textarea
              id="cancel-reason"
              className="mt-1 min-h-[72px]"
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}
