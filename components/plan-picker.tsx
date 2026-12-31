import { formatNgn } from "@/lib/format";
import { formatDay, formatPercent, type QuotePlan } from "@/lib/payment-plans";

/** "₦40,000 today, then 2 payments" */
export function planSummary({ payments }: Pick<QuotePlan, "payments">) {
  const [first, ...rest] = payments;
  if (rest.length === 0) return `${formatNgn(first.amountKobo)} today`;
  return `${formatNgn(first.amountKobo)} today, then ${rest.length} ${rest.length === 1 ? "payment" : "payments"}`;
}

/** How to pay. The dates and terms show under the choice they belong to. */
export function PlanPicker({
  plans,
  value,
  disabled,
  onChange,
}: {
  plans: QuotePlan[];
  value: string;
  disabled?: boolean;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset disabled={disabled} className="text-sm">
      <legend className="font-medium text-stone-800">
        How would you like to pay?
      </legend>
      <div className="mt-1.5 space-y-3">
        {plans.map((plan) => {
          const chosen = plan.id === value;
          const parts = plan.payments.length > 1;
          return (
            <div
              key={plan.id}
              className="border border-stone-200 bg-white has-checked:border-stone-900"
            >
              <label className="flex cursor-pointer items-start gap-2 px-3 py-2.5">
                <input
                  type="radio"
                  name="plan"
                  className="mt-1 accent-stone-900"
                  checked={chosen}
                  onChange={() => onChange(plan.id)}
                />
                <span>
                  <span className="block text-stone-900">{plan.name}</span>
                  <span className="block text-stone-600">
                    {planSummary(plan)}
                  </span>
                </span>
              </label>
              {chosen && (parts || plan.kind === "preorder") ? (
                <div className="border-t border-stone-100 px-3 py-3">
                  <ol className="space-y-1 tabular-nums">
                    {plan.payments.map((payment, i) => (
                      <li key={payment.dueOn} className="flex justify-between gap-4">
                        <span className="text-stone-600">
                          {i === 0 ? "Today" : formatDay(payment.dueOn)}
                        </span>
                        <span className="font-medium">
                          {formatNgn(payment.amountKobo)}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-3 text-xs leading-relaxed text-stone-600">
                    {plan.kind === "preorder"
                      ? "Your first payment secures your slot. We send your order once it has arrived and is fully paid."
                      : "We send your order once it is fully paid."}
                    {plan.feeBps > 0
                      ? ` If you cancel, or are more than ${plan.graceDays} ${plan.graceDays === 1 ? "day" : "days"} late, we may keep ${formatPercent(plan.feeBps)} of what you have paid and refund the rest.`
                      : " If you cancel, we refund what you have paid."}
                  </p>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
