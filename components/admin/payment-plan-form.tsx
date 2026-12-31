"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminField } from "@/components/admin/admin-field";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { SwitchField } from "@/components/ui/switch-field";
import { listAdminProducts, type AdminProductListItem } from "@/lib/admin-catalog";
import { deletePaymentPlan, savePaymentPlan } from "@/lib/admin-payment-plans";
import { focusFirstError } from "@/lib/focus-first-error";
import { formatNgn } from "@/lib/format";
import {
  examplePayments,
  formatPercent,
  leftToAssign,
  parsePercent,
  stepErrors,
  toSteps,
  type PaymentPlan,
  type PlanKind,
  type StepDraft,
} from "@/lib/payment-plans";

const EXAMPLE_KOBO = 20_000_000;
const MAX_STEPS = 24;
const LIST = "/admin/payment-plans";

const NEW_STEPS: StepDraft[] = [
  { percent: "40", days: "0" },
  { percent: "30", days: "30" },
  { percent: "30", days: "60" },
];

const KINDS: { value: PlanKind; label: string; hint: string }[] = [
  {
    value: "installment",
    label: "Installments",
    hint: "Pieces in stock. Kept for the customer until paid.",
  },
  {
    value: "preorder",
    label: "Pre-orders",
    hint: "Sold out or coming soon. The first payment secures a slot.",
  },
];

export function PaymentPlanForm({ plan }: { plan?: PaymentPlan }) {
  const router = useRouter();
  const [name, setName] = useState(plan?.name ?? "");
  const [kind, setKind] = useState<PlanKind>(plan?.kind ?? "installment");
  const [active, setActive] = useState(plan?.active ?? true);
  const [allProducts, setAllProducts] = useState(plan?.allProducts ?? true);
  const [productIds, setProductIds] = useState(plan?.productIds ?? []);
  const [graceDays, setGraceDays] = useState(String(plan?.graceDays ?? 7));
  const [fee, setFee] = useState(String((plan?.cancellationFeeBps ?? 0) / 100));
  const [steps, setSteps] = useState<StepDraft[]>(
    plan?.steps.map((s) => ({
      percent: String(s.percentBps / 100),
      days: String(s.daysAfter),
    })) ?? NEW_STEPS,
  );
  const [products, setProducts] = useState<AdminProductListItem[] | null>(null);
  const [productsFailed, setProductsFailed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (allProducts || products) return;
    listAdminProducts()
      .then(setProducts)
      .catch(() => setProductsFailed(true));
  }, [allProducts, products]);

  const left = leftToAssign(steps);
  const complete = left === 0 && Object.keys(stepErrors(steps)).length === 0;

  const preorder = kind === "preorder";

  function changeKind(next: PlanKind) {
    setKind(next);
    // Only a pre-order can be paid for all at once.
    if (next === "installment" && steps.length < 2) addStep();
  }

  const changeStep = (index: number, change: Partial<StepDraft>) =>
    setSteps((all) => all.map((s, i) => (i === index ? { ...s, ...change } : s)));

  function addStep() {
    const last = Number(steps.at(-1)?.days) || 0;
    setSteps([
      ...steps,
      {
        percent: left > 0 ? String(left / 100) : "",
        days: String(last + 30),
      },
    ]);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (!name.trim()) found.name = "Enter a name";
    Object.assign(found, stepErrors(steps));
    const feeBps = parsePercent(fee || "0");
    if (feeBps === null) found.fee = "Enter a percentage from 0 to 100";
    const grace = /^\d{1,3}$/.test(graceDays.trim()) ? Number(graceDays) : NaN;
    if (!(grace <= 365)) found.grace = "Enter a number of days from 0 to 365";
    if (!allProducts && productIds.length === 0) {
      found.products = "Choose at least one product";
    }
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found, "plan-");
      return;
    }
    if (left !== 0 || feeBps === null) return;
    setSaving(true);
    try {
      await savePaymentPlan({
        id: plan?.id,
        name: name.trim(),
        kind,
        active,
        allProducts,
        graceDays: grace,
        cancellationFeeBps: feeBps,
        steps: toSteps(steps),
        productIds: allProducts ? [] : productIds,
      });
      toast.success("Plan saved");
      router.push(LIST);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
      setSaving(false);
    }
  }

  async function remove() {
    if (!plan) return;
    setDeleting(true);
    try {
      await deletePaymentPlan(plan.id);
      toast.success("Plan deleted");
      router.push(LIST);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete");
      setDeleting(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(e) => void save(e)}
      className="mx-auto min-w-0 max-w-3xl space-y-6"
    >
      <div>
        <Link
          href={LIST}
          className="inline-flex min-h-11 items-center gap-1 text-sm text-stone-600 hover:text-stone-900"
        >
          <Icon icon={ChevronLeft} className="size-4" />
          Payment plans
        </Link>
        <h1 className="mt-2 font-serif text-2xl text-stone-900">
          {plan ? plan.name : "New payment plan"}
        </h1>
        {plan ? (
          <p className="mt-1 text-sm text-stone-600">
            Changes apply to new orders only.
          </p>
        ) : null}
      </div>

      <section className="space-y-4 border border-stone-200 bg-white p-4">
        <AdminField
          id="plan-name"
          label="Name"
          hint="Customers see this at checkout."
          error={errors.name}
        >
          <Input
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </AdminField>
        {/* What a plan is offered for is fixed, so orders on it keep making sense. */}
        <fieldset className="text-sm" disabled={Boolean(plan)}>
          <legend className="font-medium">For</legend>
          <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
            {KINDS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-start gap-2 border border-stone-200 px-3 py-2.5 has-checked:border-stone-900 has-disabled:cursor-default"
              >
                <input
                  type="radio"
                  name="kind"
                  className="mt-1 accent-stone-900"
                  checked={kind === option.value}
                  onChange={() => changeKind(option.value)}
                />
                <span>
                  <span className="block text-stone-900">{option.label}</span>
                  <span className="block text-stone-600">{option.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <SwitchField
          label="Offer this plan"
          checked={active}
          onCheckedChange={setActive}
        />
      </section>

      <section className="border border-stone-200 bg-white p-4">
        <h2 className="text-sm font-medium text-stone-900">Payments</h2>
        <ol className="mt-3 space-y-4">
          {steps.map((step, i) => (
            <li key={i} className="flex flex-wrap items-start gap-3">
              <AdminField
                id={`plan-percent-${i}`}
                label={
                  i > 0
                    ? `Payment ${i + 1} (%)`
                    : preorder
                      ? "To secure a slot (%)"
                      : "Down payment (%)"
                }
                error={errors[`percent-${i}`]}
                className="min-w-32 flex-1"
              >
                <Input
                  inputMode="decimal"
                  autoComplete="off"
                  value={step.percent}
                  onChange={(e) => changeStep(i, { percent: e.target.value })}
                />
              </AdminField>
              {i === 0 ? (
                <p className="min-w-32 flex-1 pt-8 text-sm text-stone-600">
                  At checkout
                </p>
              ) : (
                <AdminField
                  id={`plan-days-${i}`}
                  label={
                    preorder
                      ? "Days after first payment"
                      : "Days after down payment"
                  }
                  error={errors[`days-${i}`]}
                  className="min-w-32 flex-1"
                >
                  <Input
                    inputMode="numeric"
                    autoComplete="off"
                    value={step.days}
                    onChange={(e) => changeStep(i, { days: e.target.value })}
                  />
                </AdminField>
              )}
              <Button
                type="button"
                variant="icon"
                size="iconMd"
                className={i < 1 || (steps.length < 3 && !preorder) ? "invisible mt-6" : "mt-6"}
                aria-label={`Remove payment ${i + 1}`}
                onClick={() => setSteps(steps.filter((_, at) => at !== i))}
              >
                <Icon icon={Trash2} className="size-4" />
              </Button>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={steps.length >= MAX_STEPS}
            onClick={addStep}
          >
            Add payment
          </Button>
          <p
            role="status"
            className={
              left === 0
                ? "text-sm text-emerald-800"
                : "text-sm font-medium text-red-700"
            }
          >
            {left === 0
              ? "Adds up to 100%"
              : left > 0
                ? `${formatPercent(left)} left to assign`
                : `${formatPercent(-left)} too much`}
          </p>
        </div>
        {complete ? (
          <div className="mt-4 border-t border-stone-100 pt-4 text-sm">
            <p className="text-stone-600">
              Example for {formatNgn(EXAMPLE_KOBO)}
            </p>
            <ul className="mt-2 space-y-1 tabular-nums">
              {examplePayments(EXAMPLE_KOBO, toSteps(steps)).map((p, i) => (
                <li key={i} className="flex justify-between gap-4">
                  <span>{i === 0 ? "At checkout" : `Day ${p.daysAfter}`}</span>
                  <span className="font-medium">{formatNgn(p.amountKobo)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="grid gap-4 border border-stone-200 bg-white p-4 sm:grid-cols-2">
        <AdminField
          id="plan-grace"
          label="Grace period (days)"
          hint="How late a payment can be before you are asked to cancel."
          error={errors.grace}
        >
          <Input
            inputMode="numeric"
            autoComplete="off"
            value={graceDays}
            onChange={(e) => setGraceDays(e.target.value)}
          />
        </AdminField>
        <AdminField
          id="plan-fee"
          label="Cancellation fee (%)"
          hint="Kept from what the customer has paid. 0 refunds all of it."
          error={errors.fee}
        >
          <Input
            inputMode="decimal"
            autoComplete="off"
            value={fee}
            onChange={(e) => setFee(e.target.value)}
          />
        </AdminField>
      </section>

      <section className="space-y-4 border border-stone-200 bg-white p-4">
        <SwitchField
          label="All products"
          description="Turn off to choose which ones."
          checked={allProducts}
          onCheckedChange={setAllProducts}
        />
        {allProducts ? null : productsFailed ? (
          <p role="alert" className="text-sm text-red-700">
            Could not load products. Reload the page to try again.
          </p>
        ) : !products ? (
          <p className="text-sm text-stone-500">Loading products…</p>
        ) : (
          <fieldset id="plan-products" tabIndex={-1} className="space-y-2">
            <legend className="mb-2 text-sm font-medium">Products</legend>
            {products.map((product) => (
              <CheckboxField
                key={product.id}
                id={`plan-product-${product.id}`}
                label={product.name}
                checked={productIds.includes(product.id)}
                onCheckedChange={(on) =>
                  setProductIds((ids) =>
                    on
                      ? [...ids, product.id]
                      : ids.filter((id) => id !== product.id),
                  )
                }
              />
            ))}
            {errors.products ? (
              <p className="text-xs text-red-700">{errors.products}</p>
            ) : null}
          </fieldset>
        )}
      </section>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={saving || left !== 0}>
          <SpinnerButtonContent pending={saving} label="Saving">
            Save plan
          </SpinnerButtonContent>
        </Button>
        {plan ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setConfirmDelete(true)}
          >
            Delete plan
          </Button>
        ) : null}
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this plan?"
        description="Orders already on it carry on as they are."
        confirmLabel="Delete plan"
        confirming={deleting}
        destructive
        onConfirm={remove}
      />
    </form>
  );
}
