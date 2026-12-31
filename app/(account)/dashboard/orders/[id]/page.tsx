"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { OrderActions } from "@/components/account/order-actions";
import { OrderDetails } from "@/components/account/order-details";
import { OrderPlanSchedule } from "@/components/account/order-plan";
import { OrderProgress } from "@/components/account/order-progress";
import { OrderReviews } from "@/components/account/order-reviews";
import { OrderTracking } from "@/components/account/order-tracking";
import { useAuth } from "@/components/auth-provider";
import { EmptyState } from "@/components/empty-state";
import { Icon } from "@/components/icons/icon";
import { TrackedOrderSkeleton } from "@/components/ui/skeleton-layouts";
import { ApiHttpError } from "@/lib/api";
import { formatLagosDateTime } from "@/lib/lagos-time";
import { isCancelled } from "@/lib/order-status";
import { viewOrder, type CustomerOrder } from "@/lib/orders";
import { useLiveRefresh } from "@/lib/use-live-refresh";

export default function AccountOrderPage() {
  const { id } = useParams<{ id: string }>();
  const { authReady, session } = useAuth();
  const router = useRouter();
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [error, setError] = useState<"missing" | "failed" | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    let stale = false;
    viewOrder(id, {})
      .then((found) => {
        if (!stale) setOrder(found);
      })
      .catch((e) => {
        if (stale) return;
        setError(
          e instanceof ApiHttpError && e.status === 404 ? "missing" : "failed",
        );
      });
    return () => {
      stale = true;
    };
  }, [authReady, session, router, id, attempt]);

  const changedHere = useLiveRefresh(
    order && session ? id : null,
    () => viewOrder(id, {}),
    setOrder,
  );

  return (
    <div className="mx-auto w-full max-w-3xl">
      <Link
        href="/dashboard#orders"
        className="inline-flex min-h-11 items-center gap-1 text-sm text-stone-600 hover:text-stone-900"
      >
        <Icon icon={ChevronLeft} className="size-4" />
        Orders
      </Link>
      {error ? (
        <EmptyState
          compact
          framed
          className="mt-4"
          title={error === "missing" ? "Order not found" : "Could not load this order"}
          description={
            error === "missing"
              ? "It may belong to another account."
              : "Check your connection and try again."
          }
          action={
            error === "missing"
              ? { label: "See your orders", href: "/dashboard" }
              : {
                  label: "Try again",
                  onClick: () => {
                    setError(null);
                    setAttempt((n) => n + 1);
                  },
                }
          }
        />
      ) : !order ? (
        <TrackedOrderSkeleton />
      ) : (
        <>
          <h1 className="mt-2 font-serif text-2xl text-stone-900 sm:text-3xl">
            Order {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Placed {formatLagosDateTime(order.createdAt)}
          </p>
          <div className="mt-6 space-y-6 border border-stone-200 bg-white p-5">
            {isCancelled(order) ? null : (
              <div className="border-b border-stone-100 pb-6">
                <OrderProgress order={order} />
                <OrderTracking tracking={order.tracking} />
              </div>
            )}
            <OrderDetails order={order} />
            {order.plan ? <OrderPlanSchedule plan={order.plan} cancelled={order.status === "cancelled"} /> : null}
            <div className="border-t border-stone-100 pt-6 empty:hidden">
              <OrderActions
                order={order}
                onChange={(changed) => {
                  changedHere();
                  setOrder(changed);
                }}
              />
            </div>
            <OrderReviews order={order} />
          </div>
        </>
      )}
    </div>
  );
}
