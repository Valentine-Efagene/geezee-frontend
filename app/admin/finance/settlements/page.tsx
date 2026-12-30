"use client";

import { useCallback, useEffect, useState } from "react";
import { FinancePageHeader } from "@/components/admin/finance/finance-page-header";
import { Button } from "@/components/ui/button";
import {
  fetchFinanceSummary,
  fetchSettlements,
  formatKobo,
  syncPaystackSettlements,
  type FinanceSummary,
  type JournalEntry,
} from "@/lib/admin-finance";
import { formatLagosDateTime } from "@/lib/lagos-time";
import { missingFeesNote } from "@/lib/missing-fees";
import { cn } from "@/lib/cn";
import { FinanceSummarySkeleton } from "@/components/ui/skeleton-layouts";

export default function FinanceSettlementsPage() {
  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [settlements, setSettlements] = useState<JournalEntry[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, st] = await Promise.all([
        fetchFinanceSummary({ all: true }),
        fetchSettlements(),
      ]);
      setSummary(s);
      setSettlements(st);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSync() {
    setSyncing(true);
    setError(null);
    setMessage(null);
    try {
      const result = await syncPaystackSettlements();
      setMessage(
        `Synced ${result.scanned} settlement(s): ${result.posted} posted, ${result.duplicate} already booked, ${result.skipped} skipped.${
          result.feesRecorded > 0
            ? ` Added Paystack fees for ${result.feesRecorded} earlier payment${result.feesRecorded === 1 ? "" : "s"}.`
            : ""
        }`,
      );
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  const clearing = summary?.paystackClearingBalanceKobo ?? 0;
  const bank = summary?.bankAndCashBalanceKobo ?? 0;
  const awaiting = clearing;

  return (
    <div className="mx-auto min-w-0 max-w-5xl space-y-6">
      <FinancePageHeader
        section="Settlements"
        title="Settlements"
        description="When Paystack pays out, sync brings that settlement into the books: money leaves 1100 Paystack clearing and lands in 1200 Bank and cash."
        action={
          <Button
            type="button"
            variant="secondary"
            disabled={syncing}
            onClick={() => void handleSync()}
          >
            {syncing ? "Syncing…" : "Sync Paystack settlements"}
          </Button>
        }
      />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {message ? <p className="text-sm text-stone-600">{message}</p> : null}
      {loading && summary == null ? <FinanceSummarySkeleton /> : null}
      {summary ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <BalanceCard
            label="Paystack clearing · 1100"
            value={formatKobo(clearing)}
            hint={
              clearing > 0
                ? "Paid orders, less Paystack fees and refunds, until the payout is synced."
                : "Clearing is empty."
            }
          />
          <BalanceCard
            label="Bank and cash · 1200"
            value={formatKobo(bank)}
            negative={bank < 0}
            hint="What Paystack has paid out, less refunds sent by bank transfer."
          />
          <BalanceCard
            label="Awaiting settlement"
            value={formatKobo(awaiting)}
            hint={[
              settlements.length === 0
                ? `Once synced, bank and cash would read ${formatKobo(bank + awaiting)}.`
                : `${settlements.length} settlement(s) already synced.`,
              missingFeesNote(summary.paymentsWithoutFeeCount),
            ]
              .filter(Boolean)
              .join(" ")}
          />
        </div>
      ) : null}
      <section className="rounded-none border border-stone-200 bg-stone-50 p-4 text-sm leading-relaxed text-stone-700">
        <h2 className="font-medium text-stone-900">How this works</h2>
        <ul className="mt-2 list-inside list-disc space-y-1 text-stone-600">
          <li>
            Paid orders credit revenue (4000/4100) and debit Paystack clearing
            (1100).
          </li>
          <li>
            Paystack&apos;s fee (5100) comes off clearing with each payment, so a
            payout does not count it again. Syncing also looks up any fee that is
            missing.
          </li>
          <li>Payments do not touch bank and cash until a settlement is synced.</li>
          <li>
            Paystack takes refunds out of your next payout, so they come off
            clearing once Paystack confirms them. Only refunds you send by bank
            transfer leave bank and cash.
          </li>
          <li>Syncing does not issue a Paystack refund.</li>
        </ul>
      </section>
      <div className="rounded-none border border-stone-200 bg-white">
        <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
          <h2 className="text-sm font-medium text-stone-900">Settlements</h2>
          <span className="text-xs text-stone-500">
            {settlements.length} synced
          </span>
        </div>
        {settlements.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-stone-500">
            No settlements have been synced yet. Use Sync Paystack settlements
            when a payout has been made.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {settlements.map((s) => (
              <li key={s.id} className="px-4 py-3 text-sm">
                <p className="font-mono text-xs text-stone-600">{s.reference}</p>
                <p className="mt-1 text-stone-800">{s.description}</p>
                <p className="mt-1 text-xs text-stone-500">
                  {formatLagosDateTime(s.postedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function BalanceCard({
  label,
  value,
  hint,
  negative,
}: {
  label: string;
  value: string;
  hint: string;
  negative?: boolean;
}) {
  return (
    <div className="rounded-none border border-stone-200 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-stone-500">{label}</p>
      <p
        className={cn(
          "mt-2 text-xl font-medium tabular-nums",
          negative ? "text-red-800" : "text-stone-900",
        )}
      >
        {value}
      </p>
      <p className="mt-2 text-xs text-stone-500">{hint}</p>
    </div>
  );
}