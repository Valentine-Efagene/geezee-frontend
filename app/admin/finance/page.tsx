"use client";

import Link from "next/link";
import { PlainLink } from "@/components/ui/plain-link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FinanceDateRange } from "@/components/admin/finance/finance-date-range";
import { FinancePageHeader } from "@/components/admin/finance/finance-page-header";
import { useFinanceRange } from "@/components/admin/finance/use-finance-range";
import {
  fetchFinanceSummary,
  fetchJournal,
  fetchPaidOrders,
  formatKobo,
  type FinanceSummary,
  type JournalEntry,
  type PaidOrderRow,
} from "@/lib/admin-finance";
import { formatApiError } from "@/lib/api-error";
import {
  journalActivityAmountKobo,
  journalActivityTitle,
  orderIdFromJournalReference,
} from "@/lib/finance-journal-ui";
import { missingFeesNote } from "@/lib/missing-fees";
import {
  endOfLagosDay,
  formatLagosDateInput,
  parseLagosDateInput,
  startOfLagosDay,
} from "@/lib/lagos-time";
import { cn } from "@/lib/cn";
import { FinanceSummarySkeleton } from "@/components/ui/skeleton-layouts";

function grossKobo(s: FinanceSummary) {
  return s.grossProductRevenueKobo + s.grossShippingRevenueKobo;
}

export default function FinanceOverviewPage() {
  const rangeCtl = useFinanceRange("all");
  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [activity, setActivity] = useState<JournalEntry[]>([]);
  const [orders, setOrders] = useState<PaidOrderRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const chartRange = useMemo(() => {
    const to = endOfLagosDay();
    const from = startOfLagosDay(
      new Date(to.getTime() - 6 * 86_400_000),
    );
    return { from: from.toISOString(), to: to.toISOString(), journalLimit: 200, kind: "order_payment" };
  }, []);

  const load = useCallback(async () => {
    const [summaryRes, journalRes, ordersRes, chartRes] =
      await Promise.allSettled([
        fetchFinanceSummary(rangeCtl.range),
        fetchJournal({ ...rangeCtl.range, journalLimit: 15 }),
        fetchPaidOrders(),
        fetchJournal(chartRange),
      ]);
    const errors: string[] = [];
    if (summaryRes.status === "fulfilled") setSummary(summaryRes.value);
    else errors.push("Summary failed");
    if (journalRes.status === "fulfilled") setActivity(journalRes.value);
    else errors.push("Activity failed");
    if (ordersRes.status === "fulfilled") setOrders(ordersRes.value);
    if (chartRes.status === "fulfilled") setChartJournal(chartRes.value);
    setError(errors.length ? errors.join(" · ") : null);
    setLoading(false);
  }, [rangeCtl.range, chartRange]);

  const [chartJournal, setChartJournal] = useState<JournalEntry[]>([]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  const chartDays = useMemo(() => {
    const buckets = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86_400_000);
      buckets.set(formatLagosDateInput(d), 0);
    }
    for (const entry of chartJournal) {
      if (entry.kind !== "order_payment") continue;
      const day = formatLagosDateInput(new Date(entry.postedAt));
      if (!buckets.has(day)) continue;
      const revenue = entry.lines
        .filter((l) => l.accountCode === "4000" || l.accountCode === "4100")
        .reduce((s, l) => s + l.creditKobo, 0);
      buckets.set(day, (buckets.get(day) ?? 0) + revenue);
    }
    return [...buckets.entries()];
  }, [chartJournal]);

  const maxChart = Math.max(...chartDays.map(([, v]) => v), 1);

  const partialOrder = orders.find((o) => o.refundStatus === "partial_refund");

  return (
    <div className="mx-auto min-w-0 max-w-5xl space-y-8">
      <FinancePageHeader
        section="Summary"
        title="Summary"
        description="Revenue, refunds, Paystack fees, and ledger balances. Filter by period; clearing and bank balances are all-time."
      />
      <FinanceDateRange
        rangePreset={rangeCtl.rangePreset}
        fromDate={rangeCtl.fromDate}
        toDate={rangeCtl.toDate}
        onMonth={rangeCtl.selectMonth}
        onAll={rangeCtl.selectAll}
        onFromChange={rangeCtl.setFromDate}
        onToChange={rangeCtl.setToDate}
        onCustomFrom={() => rangeCtl.setRangePreset("custom")}
        onCustomTo={() => rangeCtl.setRangePreset("custom")}
      />
      {error ? (
        <p className="rounded-sm bg-red-50 px-3 py-2 text-sm text-red-800">
          {formatApiError(error, error)}
        </p>
      ) : null}
      {loading && summary == null ? <FinanceSummarySkeleton cards={6} /> : null}
      {summary ? (
        <section className="grid gap-3 sm:grid-cols-2">
          <MetricCard
            label={`Net revenue · ${rangeCtl.periodLabel}`}
            value={formatKobo(summary.netTotalKobo)}
            hint={`Gross ${formatKobo(grossKobo(summary))} less ${formatKobo(summary.cashOutRefundsKobo)} in refunds. Shipping ${formatKobo(summary.netShippingKobo)}.`}
          />
          <MetricCard
            label={`Paid orders · ${rangeCtl.periodLabel}`}
            value={String(summary.paidOrderCount)}
            hint={
              summary.paidOrderCount > 0
                ? `${formatKobo(Math.round(grossKobo(summary) / summary.paidOrderCount))} on average, delivery included.`
                : "No paid orders in this period."
            }
          />
          <MetricCard
            label={`Refunds · ${rangeCtl.periodLabel}`}
            value={formatKobo(summary.cashOutRefundsKobo)}
            hint={
              summary.refundCount > 0
                ? `${summary.refundCount} refund${summary.refundCount === 1 ? "" : "s"}.${
                    partialOrder
                      ? ` ${formatKobo(partialOrder.totalRemainingKobo)} still refundable on ${partialOrder.orderNumber}.`
                      : ""
                  }`
                : "No refunds recorded in this period."
            }
          />
          <MetricCard
            label={`Paystack fees · ${rangeCtl.periodLabel}`}
            value={formatKobo(summary.paystackFeesKobo)}
            hint={
              missingFeesNote(summary.paymentsWithoutFeeCount) ||
              "What Paystack kept from each payment. Refunds do not return it."
            }
          />
          <MetricCard
            label={`Revenue after fees · ${rangeCtl.periodLabel}`}
            value={formatKobo(summary.netAfterFeesKobo)}
            hint={`Net revenue ${formatKobo(summary.netTotalKobo)} less ${formatKobo(summary.paystackFeesKobo)} in Paystack fees.`}
          />
          <div className="rounded-none border border-stone-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-stone-500">
              Balances · all time
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-stone-600">Paystack clearing</dt>
                <dd className="font-medium tabular-nums text-stone-900">
                  {formatKobo(summary.paystackClearingBalanceKobo)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-stone-600">Bank and cash</dt>
                <dd
                  className={cn(
                    "font-medium tabular-nums",
                    summary.bankAndCashBalanceKobo < 0
                      ? "text-red-800"
                      : "text-stone-900",
                  )}
                >
                  {formatKobo(summary.bankAndCashBalanceKobo)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-stone-500">
              Syncing a Paystack payout moves clearing into bank. Fees come off
              clearing with each payment, and Paystack refunds once Paystack
              confirms them.
            </p>
          </div>
        </section>
      ) : null}

      {loading && summary == null ? null : (
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-none border border-stone-200 bg-white p-4">
          <h2 className="text-sm font-medium text-stone-900">
            Net revenue · last 7 days
          </h2>
          <p className="text-xs text-stone-500">Lagos calendar days</p>
          <ul className="mt-6 flex items-end justify-between gap-2">
            {chartDays.map(([day, kobo]) => {
              const label = parseLagosDateInput(day);
              const short = label.toLocaleDateString("en-GB", {
                timeZone: "Africa/Lagos",
                day: "numeric",
                month: "short",
              });
              return (
                <li
                  key={day}
                  className="flex min-w-0 flex-1 flex-col items-center gap-2"
                >
                  <div
                    className="w-full max-w-12 rounded-sm bg-stone-900"
                    style={{
                      height: `${Math.max(8, Math.round((kobo / maxChart) * 96))}px`,
                    }}
                    title={formatKobo(kobo)}
                  />
                  <span className="text-[10px] text-stone-500">{short}</span>
                  {kobo > 0 ? (
                    <span className="text-[10px] font-medium text-stone-700">
                      ₦{Math.round(kobo / 100_000)}k
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
        <section className="rounded-none border border-stone-200 bg-white p-4">
          <h2 className="text-sm font-medium text-stone-900">Recent activity</h2>
          <ul className="mt-3 divide-y divide-stone-100">
            {activity.length === 0 ? (
              <li className="py-4 text-sm text-stone-500">No entries yet.</li>
            ) : (
              activity.map((entry) => {
                const amount = journalActivityAmountKobo(entry);
                const orderId = orderIdFromJournalReference(entry.reference);
                const title = journalActivityTitle(entry);
                return (
                  <li
                    key={entry.id}
                    className="flex items-start justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      {orderId && entry.kind !== "paystack_settlement" ? (
                        <PlainLink
                          href={`/admin/orders/${orderId}`}
                          tone="emphasis"
                          size="md"
                        >
                          {title}
                        </PlainLink>
                      ) : (
                        <p className="font-medium text-stone-900">{title}</p>
                      )}
                      {entry.description ? (
                        <p className="text-xs text-stone-500 italic">
                          {entry.description}
                        </p>
                      ) : null}
                    </div>
                    {amount > 0 ? (
                      <span
                        className={cn(
                          "shrink-0 font-medium tabular-nums",
                          entry.kind === "order_refund"
                            ? "text-red-800"
                            : "text-stone-900",
                        )}
                      >
                        {entry.kind === "order_refund" ||
                        entry.kind === "paystack_fee"
                          ? "−"
                          : ""}
                        {formatKobo(amount)}
                      </span>
                    ) : null}
                  </li>
                );
              })
            )}
          </ul>
        </section>
      </div>
      )}

      <section>
        <h2 className="text-sm font-medium text-stone-900">Go to</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <GoToCard
            href="/admin/finance/orders"
            title="Orders"
            body={
              loading || summary == null
                ? "Loading paid orders…"
                : `${summary.paidOrderCount} paid order${summary.paidOrderCount === 1 ? "" : "s"} in this period.`
            }
          />
          <GoToCard
            href="/admin/finance/refunds"
            title="Refunds"
            body="Send a refund through Paystack, or check on earlier ones."
          />
          <GoToCard
            href="/admin/finance/settlements"
            title="Settlements"
            body={
              summary
                ? `${formatKobo(summary.paystackClearingBalanceKobo)} still in Paystack clearing until synced.`
                : "Sync Paystack payouts into the ledger."
            }
          />
          <GoToCard
            href="/admin/finance/journal"
            title="Journal"
            body="Filter by account, type, or date."
          />
        </div>
      </section>
    </div>
  );
}

function MetricCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-none border border-stone-200 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-medium tabular-nums text-stone-900">
        {value}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-stone-500">{hint}</p>
    </div>
  );
}

function GoToCard({
  href,
  title,
  body,
}: {
  href: string;
  title: string;
  body: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-none border border-stone-200 bg-white p-4 transition-colors hover:border-stone-300 hover:bg-stone-50"
    >
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
        {title}
      </p>
      <p className="mt-2 text-sm text-stone-700">{body}</p>
    </Link>
  );
}