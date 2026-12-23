"use client";

import Link from "next/link";
import { PlainLink } from "@/components/ui/plain-link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  applyDashboardOrderFilters,
  DashboardOrderFilters,
  defaultDashboardOrderFilters,
  type DashboardOrderFilterState,
} from "@/components/account/dashboard-order-filters";
import { OrderTracking } from "@/components/account/order-tracking";
import { OrderProgress } from "@/components/account/order-progress";
import { EmptyState } from "@/components/empty-state";
import { SuggestedBadge } from "@/components/admin/suggested-badge";
import { useAuth } from "@/components/auth-provider";
import { linkButtonClassName } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { apiFetch } from "@/lib/api";
import { formatNgn } from "@/lib/format";
import { deliveryLabel, isFulfilled } from "@/lib/delivery";
import { fetchMyOrders, type CustomerOrder } from "@/lib/orders";
import { formatRelativeTime, timeGreeting } from "@/lib/relative-time";

type MeResponse = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

function displayName(me: MeResponse | null, sessionName?: string, email?: string) {
  const name = me?.name?.trim() || sessionName?.trim();
  if (name) return name.split(" ")[0] ?? name;
  if (email) return email.split("@")[0] ?? "there";
  return "there";
}

/** Waiting for payment, or paid and not with the customer yet. */
function isActive(order: CustomerOrder) {
  return (
    order.status === "placed" ||
    (order.status === "paid" && !isFulfilled(order.tracking))
  );
}

function orderHeadline(orders: CustomerOrder[]): string {
  const active = orders.find(isActive);
  if (!active) return "Here is your order history.";
  if (active.status === "paid") {
    return "You have an order in progress.";
  }
  return "You have an order waiting for payment.";
}

export default function AccountOverviewPage() {
  const { authReady, session } = useAuth();
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderFilters, setOrderFilters] = useState<DashboardOrderFilterState>(
    defaultDashboardOrderFilters,
  );

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    Promise.all([apiFetch<MeResponse>("/me"), fetchMyOrders()])
      .then(([profile, mine]) => {
        setMe(profile);
        setOrders(mine);
      })
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : "Could not load your account",
        ),
      )
      .finally(() => setLoading(false));
  }, [authReady, session, router]);

  const firstName = displayName(me, session?.name, session?.email);
  const currentOrder = useMemo(
    () => orders.find(isActive) ?? null,
    [orders],
  );
  const pastOrders = useMemo(
    () => orders.filter((o) => o.id !== currentOrder?.id),
    [orders, currentOrder],
  );
  const filteredPastOrders = useMemo(
    () => applyDashboardOrderFilters(pastOrders, orderFilters),
    [pastOrders, orderFilters],
  );

  if (!authReady || !session) {
    return <PageLoader label="Loading account" />;
  }

  if (loading) {
    return <PageLoader label="Loading your orders" className="py-16" />;
  }

  const primaryLine = currentOrder?.items[0];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-10">
      <header>
        <h1 className="font-serif text-2xl text-stone-900 sm:text-3xl">
          {timeGreeting(firstName)}
        </h1>
        <p className="mt-2 text-sm text-stone-600">{orderHeadline(orders)}</p>
      </header>

      {currentOrder ? (
        <section className="rounded-none border border-stone-200 bg-white p-5 shadow-sm shadow-stone-900/5">
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Your current order
          </p>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:gap-6">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-stone-900">
                {primaryLine
                  ? `${primaryLine.productName} · ${primaryLine.variantLabel}`
                  : currentOrder.orderNumber}
              </p>
              <p className="mt-1 text-sm text-stone-600">
                Order {currentOrder.orderNumber} ·{" "}
                {formatRelativeTime(currentOrder.createdAt)}
              </p>
              <p className="mt-2 text-lg font-medium text-stone-900">
                {formatNgn(currentOrder.totalKobo)}
              </p>
            </div>
          </div>
          <div className="mt-6 border-t border-stone-100 pt-6">
            <OrderProgress
              status={currentOrder.status}
              pickup={currentOrder.pickup}
              tracking={currentOrder.tracking}
            />
            <OrderTracking tracking={currentOrder.tracking} />
          </div>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">
                {currentOrder.pickup ? "Pick up from" : "Deliver to"}
              </dt>
              <dd className="mt-1 text-stone-800">
                {(currentOrder.pickup
                  ? currentOrder.pickupAddress
                  : currentOrder.delivery?.line) ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-stone-500">
                Payment
              </dt>
              <dd className="mt-1 capitalize text-stone-800">
                {currentOrder.status === "paid"
                  ? `Paid · ${formatNgn(currentOrder.totalKobo)}`
                  : `Pending · ${formatNgn(currentOrder.totalKobo)}`}
              </dd>
            </div>
          </dl>
        </section>
      ) : (
        <section className="rounded-none border border-dashed border-stone-300 bg-white/60 p-6 text-center text-sm text-stone-600">
          No active orders.{" "}
          <PlainLink href="/shop" tone="emphasis" size="md">
            Continue shopping
          </PlainLink>
        </section>
      )}

      <section id="orders">
        <h2 className="font-medium text-stone-900">Past orders</h2>
        <DashboardOrderFilters
          orders={pastOrders}
          value={orderFilters}
          onChange={setOrderFilters}
        />
        {pastOrders.length === 0 ? (
          <div className="mt-4 rounded-none border border-stone-200 bg-white">
            <EmptyState
              compact
              title="No orders yet"
              description="Orders you place while signed in will show up here."
              action={{ label: "Shop now", href: "/shop" }}
            />
          </div>
        ) : filteredPastOrders.length === 0 ? (
          <div className="mt-4 rounded-none border border-stone-200 bg-white">
            <EmptyState
              compact
              title="No orders match"
              description="Try clearing filters or choose a different status."
            />
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200 rounded-none border border-stone-200 bg-white">
            {filteredPastOrders.map((o) => {
              const line = o.items[0];
              const more = o.items.length - 1;
              return (
                <li
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-stone-900">
                      {line
                        ? `${line.productName}${more > 0 ? ` +${more}` : ""}`
                        : o.orderNumber}
                    </p>
                    <p className="text-xs text-stone-500">
                      {o.orderNumber} · {formatRelativeTime(o.createdAt)} ·{" "}
                      <span className="capitalize">
                        {o.tracking ? deliveryLabel(o.tracking.status) : o.status}
                      </span>
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-medium text-stone-900">
                    {formatNgn(o.totalKobo)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="rounded-none border border-dashed border-stone-300 bg-stone-50/50 p-5">
        <h2 className="flex items-center text-sm font-medium text-stone-800">
          Saved addresses
          <SuggestedBadge />
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Re-use delivery addresses from checkout in a future update.
        </p>
      </section>

      <section className="rounded-none border border-dashed border-stone-300 bg-stone-50/50 p-5">
        <h2 className="flex items-center text-sm font-medium text-stone-800">
          Wishlist
          <SuggestedBadge />
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Save favourites from the shop when wishlists launch.
        </p>
      </section>

      <section aria-labelledby="settings-heading">
        <h2
          id="settings-heading"
          className="text-sm font-medium text-stone-900"
        >
          Account settings
        </h2>
        <dl className="mt-4 divide-y divide-stone-200 rounded-none border border-stone-200 bg-white text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <dt className="text-stone-500">Name</dt>
            <dd className="font-medium text-stone-900">
              {me?.name?.trim() || session.name?.trim() || "—"}
            </dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <dt className="text-stone-500">Email</dt>
            <dd className="text-stone-900">{session.email}</dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <dt className="text-stone-500">Password</dt>
            <dd>
              <PlainLink href="/settings/password" tone="emphasis" size="md">
                Change
              </PlainLink>
            </dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-stone-500">
            <dt className="flex items-center">
              Notifications
              <SuggestedBadge />
            </dt>
            <dd className="text-xs">Coming later</dd>
          </div>
        </dl>
      </section>

      <Link
        href="/shop"
        className={linkButtonClassName({
          variant: "secondary",
          fullWidth: true,
        })}
      >
        Continue shopping
      </Link>
    </div>
  );
}