"use client";

import Link from "next/link";
import { PlainLink } from "@/components/ui/plain-link";
import { useCallback, useEffect, useState } from "react";
import { FinanceDateRange } from "@/components/admin/finance/finance-date-range";
import { FinancePageHeader } from "@/components/admin/finance/finance-page-header";
import { MoneyStatement } from "@/components/admin/finance/money-statement";
import { RevenueChart } from "@/components/admin/finance/revenue-chart";
import { useFinanceRange } from "@/components/admin/finance/use-finance-range";
import {
  fetchDailyRevenue,
  fetchFinanceSummary,
  fetchJournal,
  fetchPaidOrders,
  formatKobo,
  type DailyRevenue,
  type FinanceSummary,
  type JournalEntry,
  type PaidOrderRow,
} from "@/lib/admin-finance";
import { formatApiError } from "@/lib/api-error";
import {
  journalActivityAmountKobo,
  journalActivityTitle,
  journalSentence,
  orderIdOf,
} from "@/lib/finance-journal-ui";
import { accountName, belowZeroNote } from "@/lib/ledger-accounts";
import { missingFeesNote } from "@/lib/missing-fees";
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
  const [daily, setDaily] = useState<DailyRevenue[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [summaryRes, journalRes, ordersRes, chartRes] =
      await Promise.allSettled([
        fetchFinanceSummary(rangeCtl.range),
        fetchJournal({ ...rangeCtl.range, journalLimit: 15 }),
        fetchPaidOrders(),
        fetchDailyRevenue(),
      ]);
    const errors: string[] = [];
    if (summaryRes.status === "fulfilled") setSummary(summaryRes.value);
    else errors.push("Summary failed");
    if (journalRes.status === "fulfilled") setActivity(journalRes.value);
    else errors.push("Activity failed");
    if (ordersRes.status === "fulfilled") setOrders(ordersRes.value);
    if (chartRes.status === "fulfilled") setDaily(chartRes.value);
    else errors.push("Chart failed");
    setError(errors.length ? errors.join(" · ") : null);
    setLoading(false);
  }, [rangeCtl.range]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  const partialOrder = orders.find((o) => o.refundStatus === "partial_refund");

  return (
    <div className="mx-auto min-w-0 max-w-5xl space-y-8">
      <FinancePageHeader
        section="Summary"
        title="Summary"
        description="What customers paid, what went back to them, what Paystack kept, and where the rest is now."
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
      {loading && summary == null ? <FinanceSummarySkeleton cards={2} lines={5} /> : null}
      {summary ? (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="border border-stone-200 bg-white p-4">
            <h2 className="text-sm font-medium text-stone-900">
              What the shop made · {rangeCtl.periodLabel}
            </h2>
            <MoneyStatement
              rows={[
                {
                  label: "Money collected",
                  kobo: grossKobo(summary),
                  note:
                    summary.paidOrderCount > 0
                      ? `${summary.paidOrderCount} paid order${summary.paidOrderCount === 1 ? "" : "s"}, ${formatKobo(Math.round(grossKobo(summary) / summary.paidOrderCount))} on average, delivery included.`
                      : "No paid orders in this period.",
                },
                {
                  label: "Refunds",
                  kobo: summary.cashOutRefundsKobo,
                  as: "less",
                  note:
                    summary.refundCount > 0
                      ? `${summary.refundCount} refund${summary.refundCount === 1 ? "" : "s"} back to customers.`
                      : "No refunds in this period.",
                },
                ...(summary.cancellationFeesKobo
                  ? [
                      {
                        label: "Cancellation fees",
                        kobo: summary.cancellationFeesKobo,
                        note: "Kept from orders cancelled part way through paying.",
                      },
                    ]
                  : []),
                {
                  label: "Net revenue",
                  kobo: summary.netTotalKobo,
                  as: "total",
                  note:
                    summary.restockingKeptKobo > 0
                      ? `Includes ${formatKobo(summary.restockingKeptKobo)} kept as restocking when customers returned items.`
                      : summary.cancellationFeesKobo > 0
                        ? "Money collected less refunds, plus cancellation fees."
                        : "Money collected less refunds.",
                },
                {
                  label: "Paystack fees",
                  kobo: summary.paystackFeesKobo,
                  as: "less",
                  note:
                    missingFeesNote(summary.paymentsWithoutFeeCount) ||
                    "What Paystack kept from each payment. Refunds do not return it.",
                },
                {
                  label: "Revenue after fees",
                  kobo: summary.netAfterFeesKobo,
                  as: "total",
                  note: "What is left for the shop.",
                },
              ]}
            />
          </section>
          <section className="border border-stone-200 bg-white p-4">
            <h2 className="text-sm font-medium text-stone-900">
              Where the money is now · all time
            </h2>
            <MoneyStatement
              rows={[
                {
                  label: accountName("1100", ""),
                  kobo: summary.paystackClearingBalanceKobo,
                  note:
                    belowZeroNote("1100", summary.paystackClearingBalanceKobo) ||
                    "Not paid into your bank yet. Fees and refunds are already taken off.",
                },
                {
                  label: accountName("1200", ""),
                  kobo: summary.bankAndCashBalanceKobo,
                  note:
                    belowZeroNote("1200", summary.bankAndCashBalanceKobo) ||
                    "Paystack payouts synced so far. Not your full bank balance.",
                },
                {
                  label: "Together",
                  kobo:
                    summary.paystackClearingBalanceKobo +
                    summary.bankAndCashBalanceKobo,
                  as: "total",
                  note: summary.depositsHeldKobo
                    ? `Includes ${formatKobo(summary.depositsHeldKobo)} from part-paid orders. It is not revenue: it becomes a sale once an order is fully paid, or goes back if the order is cancelled.`
                    : rangeCtl.rangePreset === "all"
                      ? "The same as revenue after fees."
                      : "The same as revenue after fees for all time. The dates above do not change these three.",
                },
              ]}
            />
          </section>
        </div>
      ) : null}

      {loading && summary == null ? null : (
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-none border border-stone-200 bg-white p-4">
          <h2 className="text-sm font-medium text-stone-900">
            Net revenue · last 7 days
          </h2>
          <p className="text-xs text-stone-500">
            Money collected less refunds, before Paystack fees. Each counts on the day it
            went through, Lagos time.
          </p>
          {daily ? (
            <>
              <RevenueChart days={daily} />
              <p className="mt-4 flex justify-between gap-4 border-t border-stone-100 pt-3 text-sm">
                <span className="text-stone-700">7 days together</span>
                <span className="font-medium tabular-nums text-stone-900">
                  {formatKobo(
                    daily.reduce((sum, d) => sum + d.netRevenueKobo, 0),
                  )}
                </span>
              </p>
            </>
          ) : (
            <p className="mt-6 text-sm text-stone-500">
              The chart could not be loaded.
            </p>
          )}
        </section>
        <section className="rounded-none border border-stone-200 bg-white p-4">
          <h2 className="text-sm font-medium text-stone-900">Recent activity</h2>
          <ul className="mt-3 divide-y divide-stone-100">
            {activity.length === 0 ? (
              <li className="py-4 text-sm text-stone-500">No entries yet.</li>
            ) : (
              activity.map((entry) => {
                const amount = journalActivityAmountKobo(entry);
                const orderId = orderIdOf(entry);
                const title = journalActivityTitle(entry);
                return (
                  <li
                    key={entry.id}
                    className="flex items-start justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      {orderId ? (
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
                      <p className="mt-0.5 text-xs text-stone-500">
                        {journalSentence(entry)}
                      </p>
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
            body={
              partialOrder
                ? `${formatKobo(partialOrder.totalRemainingKobo)} can still be refunded on ${partialOrder.orderNumber}.`
                : "Send a refund through Paystack, or check on earlier ones."
            }
          />
          <GoToCard
            href="/admin/finance/settlements"
            title="Settlements"
            body={
              summary
                ? `${formatKobo(summary.paystackClearingBalanceKobo)} held by Paystack. Sync its payouts here.`
                : "Bring Paystack payouts into the books."
            }
          />
          <GoToCard
            href="/admin/finance/journal"
            title="Journal"
            body="Every payment, fee, refund and payout, one by one."
          />
        </div>
      </section>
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