import { formatNgn } from "@/lib/format";
import { formatLagosDate } from "@/lib/lagos-time";
import { formatDay, type OrderPlan } from "@/lib/payment-plans";

/** What is paid, what is left, and when. Used by the customer's pages and the shop's. */
export function OrderPlanSchedule({
  plan,
  cancelled = false,
}: {
  plan: OrderPlan;
  /** Nothing more is due on a cancelled order. */
  cancelled?: boolean;
}) {
  const payments = cancelled ? plan.payments.filter((p) => p.paidAt) : plan.payments;
  const next = plan.payments.find((p) => !p.paidAt);
  return (
    <div className="text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-xs uppercase tracking-wide text-stone-500">
          {plan.name}
        </h2>
        <p className="tabular-nums text-stone-800">
          {formatNgn(plan.paidKobo)} paid
          {plan.outstandingKobo > 0 && !cancelled
            ? `, ${formatNgn(plan.outstandingKobo)} left`
            : null}
        </p>
      </div>
      <ol className="mt-2 divide-y divide-stone-100 border-y border-stone-100 tabular-nums">
        {payments.map((p) => (
          <li key={p.position} className="flex justify-between gap-4 py-2">
            <span className="text-stone-700">
              {p.paidAt
                ? `Paid ${formatLagosDate(p.paidAt)}`
                : p.dueOn
                  ? `Due ${formatDay(p.dueOn)}`
                  : p.daysAfter === 0
                    ? "First payment"
                    : `${p.daysAfter} days after the first payment`}
              {p === next && plan.late ? (
                <span className="ml-2 font-medium text-red-700">Overdue</span>
              ) : null}
            </span>
            <span className={p.paidAt ? "text-stone-500" : "font-medium text-stone-900"}>
              {formatNgn(p.amountKobo)}
            </span>
          </li>
        ))}
      </ol>
      {plan.waitingForStock && !cancelled ? (
        <p className="mt-3 text-stone-700">
          Not in stock yet. An email goes out when it arrives.
        </p>
      ) : null}
    </div>
  );
}
