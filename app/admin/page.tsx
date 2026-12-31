"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminDashboardSkeleton } from "@/components/ui/skeleton-layouts";
import { PlainLink } from "@/components/ui/plain-link";
import {
  fetchAdminDashboard,
  type AdminDashboard,
} from "@/lib/admin-dashboard";
import { deliveryLabel } from "@/lib/delivery";
import { formatApiError } from "@/lib/api-error";
import { formatLongDate, formatRelativeTime } from "@/lib/relative-time";
import { formatKobo, formatNgn } from "@/lib/format";
import { fetchAdminReviews } from "@/lib/reviews";
import { orderStatusLabel } from "@/lib/order-status";
import { cn } from "@/lib/cn";

function statusPill(status: string) {
  const styles: Record<string, string> = {
    paid: "bg-emerald-50 text-emerald-800",
    placed: "bg-amber-50 text-amber-900",
    part_paid: "bg-sky-50 text-sky-900",
    cancelled: "bg-stone-100 text-stone-600",
  };
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 whitespace-nowrap text-xs font-medium",
        styles[status] ?? "bg-stone-100 text-stone-700",
      )}
    >
      {orderStatusLabel(status)}
    </span>
  );
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [reviews, setReviews] = useState(0);

  useEffect(() => {
    // Only a nudge: the overview is still useful without it.
    fetchAdminReviews("pending")
      .then((rows) => setReviews(rows.length))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchAdminDashboard()
      .then(setData)
      .catch((e) =>
        setError(
          formatApiError(
            e instanceof Error ? e.message : "Failed to load dashboard",
            "Failed to load dashboard",
          ),
        ),
      );
  }, []);

  if (error) {
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
        {error}
      </p>
    );
  }

  if (!data) {
    return <AdminDashboardSkeleton />;
  }

  const topMax = Math.max(
    ...data.topProductsMonth.map((p) => p.revenueKobo),
    1,
  );
  const paidRecent = data.recentOrders.filter((o) => o.status === "paid");

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Today
          </p>
          <h1 className="mt-1 font-serif text-3xl text-stone-900 sm:text-4xl">
            {formatLongDate()}
          </h1>
        </div>
        <p className="max-w-md text-right text-xs leading-relaxed text-stone-500">
          Built from live orders, variant stock, and catalog data.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Net revenue today"
          value={formatKobo(data.today.netRevenueKobo)}
          hint={`${formatKobo(data.today.collectedKobo)} from ${data.today.paidOrderCount} paid order${data.today.paidOrderCount === 1 ? "" : "s"}, less ${formatKobo(data.today.refundsKobo)} refunded. Before Paystack fees.`}
        />
        <MetricCard
          label="To fulfil"
          value={String(data.toFulfil)}
          hint="paid, not delivered or picked up"
        />
        <MetricCard
          label="Low stock"
          value={String(data.lowStock.length)}
          hint="variants with 2 or fewer left"
        />
        <MetricCard
          label="Awaiting payment"
          value={String(data.awaitingPayment.count)}
          hint={`${formatNgn(data.awaitingPayment.totalKobo)} placed, not paid`}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-8">
          <section
            id="orders"
            className="overflow-hidden rounded-none border border-stone-200 bg-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 px-4 py-3">
              <h2 className="text-sm font-medium text-stone-900">
                Recent orders
              </h2>
              <span className="text-xs text-stone-500">Latest 15</span>
            </div>
            <div className="relative overflow-x-auto" role="region" aria-label="Recent orders" tabIndex={0}>
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-4 py-2 font-medium">No.</th>
                    <th className="px-4 py-2 font-medium">Customer</th>
                    <th className="px-4 py-2 font-medium">Items</th>
                    <th className="px-4 py-2 font-medium">Total</th>
                    <th className="px-4 py-2 font-medium">Payment</th>
                    <th className="px-4 py-2 font-medium">Delivery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.recentOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-8 text-center text-stone-500"
                      >
                        No orders yet.
                      </td>
                    </tr>
                  ) : (
                    data.recentOrders.map((o) => (
                      <tr key={o.id} className="text-stone-800">
                        <td className="px-4 py-3 font-mono text-xs">
                          <PlainLink
                            href={`/admin/orders/${o.id}`}
                            tone="emphasis"
                            className="font-mono text-xs"
                          >
                            {o.orderNumber}
                          </PlainLink>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium">{o.customerName}</p>
                          <p className="text-xs text-stone-500">
                            {o.locationLine || "—"} ·{" "}
                            {formatRelativeTime(o.createdAt)}
                          </p>
                        </td>
                        <td className="max-w-[200px] truncate px-4 py-3 text-xs text-stone-600">
                          {o.itemsSummary || "—"}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {formatNgn(o.totalKobo)}
                        </td>
                        <td className="px-4 py-3">{statusPill(o.status)}</td>
                        <td className="px-4 py-3 text-xs text-stone-600">
                          {o.status === "paid"
                            ? deliveryLabel(o.deliveryStatus)
                            : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-none border border-stone-200 bg-white p-4 sm:p-5">
            <h2 className="text-sm font-medium text-stone-900">
              Top products this month
            </h2>
            <p className="text-xs text-stone-500">
              Sales before refunds and Paystack fees. Delivery is not included.
            </p>
            <ul className="mt-4 space-y-4">
              {data.topProductsMonth.length === 0 ? (
                <li className="text-sm text-stone-500">No paid orders yet.</li>
              ) : (
                data.topProductsMonth.map((p, i) => (
                  <li key={p.productName}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="text-stone-500">{i + 1}.</span>
                      <span className="min-w-0 flex-1 font-medium text-stone-900">
                        {p.productName}
                      </span>
                      <span className="shrink-0 text-stone-600">
                        {p.unitsSold} sold
                      </span>
                      <span className="shrink-0 font-medium text-stone-900">
                        {formatNgn(p.revenueKobo)}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-stone-800"
                        style={{
                          width: `${Math.round((p.revenueKobo / topMax) * 100)}%`,
                        }}
                      />
                    </div>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          {data.cancellationRequests?.length ? (
            <Widget title="Cancellation requests">
              <ul className="space-y-3 text-sm">
                {data.cancellationRequests.map((c) => (
                  <li key={c.orderId}>
                    <PlainLink
                      href={`/admin/orders/${c.orderId}`}
                      tone="emphasis"
                    >
                      {c.orderNumber}
                    </PlainLink>
                    <p className="text-xs text-stone-600">
                      {formatNgn(c.totalKobo)} · {c.customerName} ·{" "}
                      {formatRelativeTime(c.requestedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </Widget>
          ) : null}

          {data.lapsedPlans ? (
            <Widget title="Overdue payments">
              <PlainLink href="/admin/orders" tone="emphasis" size="sm">
                {data.lapsedPlans} {data.lapsedPlans === 1 ? "order" : "orders"} to
                chase or cancel
              </PlainLink>
            </Widget>
          ) : null}

          {data.toStock ? (
            <Widget title="Pre-orders to stock">
              <PlainLink href="/admin/to-stock" tone="emphasis" size="sm">
                {data.toStock} {data.toStock === 1 ? "person" : "people"} waiting
              </PlainLink>
            </Widget>
          ) : null}

          {reviews ? (
            <Widget title="Reviews to check">
              <PlainLink href="/admin/reviews" tone="emphasis" size="sm">
                {reviews} {reviews === 1 ? "review" : "reviews"}
              </PlainLink>
            </Widget>
          ) : null}

          <Widget title="Low stock">
            <ul className="space-y-3 text-sm">
              {data.lowStock.length === 0 ? (
                <li className="text-stone-500">All variants stocked.</li>
              ) : (
                data.lowStock.map((v) => (
                  <li key={v.variantId}>
                    <p className="font-medium text-stone-900">{v.productName}</p>
                    <p className="text-xs text-stone-600">
                      {v.label} · {v.sku}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 text-xs font-medium",
                        v.stock <= 0 ? "text-red-700" : "text-amber-800",
                      )}
                    >
                      {v.stock} left
                    </p>
                    <PlainLink
                      href={`/admin/catalog/${v.productId}/edit`}
                      tone="muted"
                      size="xs"
                      className="mt-1 inline-block"
                    >
                      Restock
                    </PlainLink>
                  </li>
                ))
              )}
            </ul>
          </Widget>

          <Widget title="Payments to chase">
            <ul className="space-y-3 text-sm">
              {data.recentOrders.filter((o) => o.status === "placed").length ===
              0 ? (
                <li className="text-stone-500">No unpaid orders.</li>
              ) : (
                data.recentOrders
                  .filter((o) => o.status === "placed")
                  .slice(0, 5)
                  .map((o) => (
                    <li key={o.id}>
                      <p className="font-medium text-stone-900">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-stone-600">
                        {formatNgn(o.totalKobo)} · {o.customerName}
                      </p>
                    </li>
                  ))
              )}
            </ul>
          </Widget>

          <Widget title="Quick actions">
            <ul className="space-y-2 text-sm">
              <QuickLink href="/admin/catalog/new">New product</QuickLink>
              <QuickLink href="/admin/catalog">Update stock or prices</QuickLink>
              <QuickLink href="/admin/finance/refunds">Send a refund</QuickLink>
              <QuickLink href="/admin/document-templates">
                Print templates
              </QuickLink>
              <QuickLink href="/admin/email-templates">
                Edit order emails
              </QuickLink>
              <QuickLink href="/admin/deliveries">Update deliveries</QuickLink>
              <li>
                <Link
                  href="/admin/finance"
                  className="text-stone-600 hover:text-stone-900"
                >
                  Finance summary
                </Link>
              </li>
            </ul>
          </Widget>

          {paidRecent.length > 0 ? (
            <p className="text-xs text-stone-500">
              {paidRecent.length} recent paid order
              {paidRecent.length === 1 ? "" : "s"} in this list.
            </p>
          ) : null}
        </aside>
      </div>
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
    <div className="rounded-none border border-stone-200 bg-white p-4 shadow-sm shadow-stone-900/5">
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-medium text-stone-900">{value}</p>
      <p className="mt-1 text-xs text-stone-600">{hint}</p>
    </div>
  );
}

function Widget({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-none border border-stone-200 bg-white p-4">
      <h3 className="text-xs font-medium uppercase tracking-wide text-stone-500">
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function QuickLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link href={href} className="text-stone-700 hover:text-stone-900">
        {children}
      </Link>
    </li>
  );
}