"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  downloadWaitlistCsv,
  listProductWaitlist,
  notifyProductWaitlist,
  type WaitlistEntry,
} from "@/lib/admin-waitlist";
import { WaitlistTableSkeleton } from "@/components/ui/skeleton-layouts";

type Props = {
  productId: string;
  waitlistCount: number;
  canNotifyWaitlist: boolean;
  onRefresh?: () => void;
};

export function ProductWaitlistPanel({
  productId,
  waitlistCount,
  canNotifyWaitlist,
  onRefresh,
}: Props) {
  const [rows, setRows] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifying, setNotifying] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    listProductWaitlist(productId)
      .then(setRows)
      .catch((err) =>
        toast.error(err instanceof Error ? err.message : "Could not load waitlist"),
      )
      .finally(() => setLoading(false));
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  // Back-in-stock emails go out by themselves, so only ones that failed need a push.
  const pending = rows.filter(
    (r) => !r.notifiedAt && (!r.variantId || r.notifyStatus === "failed"),
  ).length;

  async function confirmNotify() {
    setNotifying(true);
    try {
      const result = await notifyProductWaitlist(productId);
      toast.success(`Sent ${result.sent}, failed ${result.failed}`);
      setNotifyOpen(false);
      load();
      onRefresh?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Notify failed");
    } finally {
      setNotifying(false);
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <h2 className="font-serif text-xl text-stone-900">Waitlist</h2>
        <p className="mt-2 text-sm text-stone-600">
          {waitlistCount} signup{waitlistCount === 1 ? "" : "s"}
          {pending > 0 ? ` · ${pending} not notified yet` : ""}
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={!canNotifyWaitlist || pending === 0}
          onClick={() => setNotifyOpen(true)}
        >
          Notify waitlist
        </Button>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="px-0 text-stone-600"
          onClick={() =>
            void downloadWaitlistCsv(productId).catch((err) =>
              toast.error(err instanceof Error ? err.message : "Export failed"),
            )
          }
        >
          Export CSV
        </Button>
      </div>
      {!canNotifyWaitlist ? (
        <p className="text-xs text-amber-800">
          Publish with prices and stock before you can notify the waitlist.
        </p>
      ) : null}

      {loading ? (
        <WaitlistTableSkeleton />
      ) : rows.length === 0 ? (
        <p className="text-sm text-stone-500">No signups yet.</p>
      ) : (
        <div className="relative max-w-full overflow-x-auto border border-stone-200" role="region" aria-label="Waitlist" tabIndex={0}>
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Phone</th>
                <th className="px-3 py-2 font-medium">Length</th>
                <th className="px-3 py-2 font-medium">Waiting for</th>
                <th className="px-3 py-2 font-medium">Notified</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-stone-100">
                  <td className="px-3 py-2">{r.name ?? "—"}</td>
                  <td className="px-3 py-2">{r.email}</td>
                  <td className="px-3 py-2">{r.phone ?? "—"}</td>
                  <td className="px-3 py-2">{r.preferredLength ?? "—"}</td>
                  <td className="px-3 py-2">
                    {r.variantLabel ? `${r.variantLabel} back in stock` : "Launch"}
                  </td>
                  <td className="px-3 py-2">
                    {r.notifiedAt ? "Yes" : r.notifyStatus === "failed" ? "Failed" : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={notifyOpen}
        onOpenChange={(open) => {
          if (!notifying) setNotifyOpen(open);
        }}
        title={`Notify ${pending} people?`}
        description="We'll email everyone who hasn't been notified yet. Each person is only emailed once."
        confirmLabel="Send emails"
        onConfirm={confirmNotify}
        confirming={notifying}
      />
    </section>
  );
}