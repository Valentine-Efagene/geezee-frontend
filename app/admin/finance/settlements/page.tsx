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
import {
  journalActivityAmountKobo,
  journalSentence,
} from "@/lib/finance-journal-ui";
import { belowZeroNote } from "@/lib/ledger-accounts";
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

  return (
    <div className="mx-auto min-w-0 max-w-5xl space-y-6">
      <FinancePageHeader
        section="Settlements"
        title="Settlements"
        description="A settlement is a payout from Paystack to your bank. Sync brings new payouts into the books, so the money moves from “Held by Paystack” to “In your bank”."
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
            label="Held by Paystack · 1100"
            value={formatKobo(clearing)}
            negative={clearing < 0}
            hint={
              clearing > 0
                ? "Customers' payments, less Paystack fees and refunds, until the payout is synced."
                : belowZeroNote("1100", clearing) ||
                  "Paystack has nothing left to pay out."
            }
          />
          <BalanceCard
            label="In your bank · 1200"
            value={formatKobo(bank)}
            negative={bank < 0}
            hint={
              belowZeroNote("1200", bank) ||
              "Paystack payouts synced so far, less refunds paid from the bank. Not your full bank balance."
            }
          />
          <BalanceCard
            label="After the next payouts"
            value={formatKobo(bank + clearing)}
            negative={bank + clearing < 0}
            hint={[
              "What “In your bank” becomes once Paystack pays out what it holds and you sync.",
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
            When a customer pays, Paystack holds the money first. It counts as
            revenue straight away.
          </li>
          <li>
            Paystack&apos;s fee comes off what it holds with each payment, so a
            payout does not count it again. Syncing also looks up any fee that is
            missing.
          </li>
          <li>Payments reach “In your bank” only when their payout is synced.</li>
          <li>
            Paystack takes refunds out of your next payout, so they come off what
            it holds once it confirms them. They do not come out of your bank.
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
                <div className="flex items-baseline justify-between gap-4">
                  <p className="text-stone-800">{journalSentence(s)}</p>
                  <p className="shrink-0 font-medium tabular-nums text-stone-900">
                    {formatKobo(journalActivityAmountKobo(s))}
                  </p>
                </div>
                <p className="mt-1 text-xs text-stone-500">
                  Synced {formatLagosDateTime(s.postedAt)}
                </p>
                <p className="mt-1 break-all font-mono text-xs text-stone-500">{s.reference}</p>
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