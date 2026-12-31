"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { AdminField } from "@/components/admin/admin-field";
import { Icon } from "@/components/icons/icon";
import { OrderItemPhoto } from "@/components/order-item-photo";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { fetchPaymentPlans } from "@/lib/admin-payment-plans";
import {
  activateSale,
  deleteSale,
  endSale,
  fetchSaleProducts,
  saveSale,
} from "@/lib/admin-sales";
import { focusFirstError } from "@/lib/focus-first-error";
import { formatNgn } from "@/lib/format";
import { formatLagosDateInput } from "@/lib/lagos-time";
import type { PaymentPlan } from "@/lib/payment-plans";
import { revalidateStorefrontCatalog } from "@/lib/revalidate-catalog-client";
import {
  discountErrors,
  discountFor,
  discountKey,
  discounted,
  parseDiscount,
  toDiscounts,
  toRules,
  type Discount,
  type Discounts,
  type Sale,
  type SaleProduct,
} from "@/lib/sales";

const LIST = "/admin/sales";
/** Select has no empty value. */
const EVERY_WAY = "every";
const NO_DISCOUNT: Discount = { unit: "percent", value: "" };

type Working = "save" | "start" | "end" | "delete";

export function SaleForm({ sale }: { sale?: Sale }) {
  const router = useRouter();
  const [name, setName] = useState(sale?.name ?? "");
  const [startsOn, setStartsOn] = useState(
    sale?.startsOn ?? formatLagosDateInput(),
  );
  const [endsOn, setEndsOn] = useState(sale?.endsOn ?? "");
  const [discounts, setDiscounts] = useState<Discounts>(() =>
    toDiscounts(sale?.rules ?? []),
  );
  const [way, setWay] = useState(EVERY_WAY);
  const [forAll, setForAll] = useState<Discount>(NO_DISCOUNT);
  const [open, setOpen] = useState<string[]>([]);
  const [plans, setPlans] = useState<PaymentPlan[]>([]);
  const [products, setProducts] = useState<SaleProduct[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [working, setWorking] = useState<Working | null>(null);
  const [confirming, setConfirming] = useState<"end" | "delete" | null>(null);

  useEffect(() => {
    Promise.all([fetchPaymentPlans(), fetchSaleProducts()])
      .then(([p, all]) => {
        setPlans(p);
        setProducts(all);
      })
      .catch(() => setLoadFailed(true));
  }, []);

  const state = sale?.state ?? "draft";
  const draft = state === "draft";
  const over = state === "ended";
  const planId = way === EVERY_WAY ? null : way;
  const waysWithDiscounts = [EVERY_WAY, ...plans.map((p) => p.id)].filter(
    (w) =>
      w !== way &&
      toRules(discounts).some((r) => (r.planId ?? EVERY_WAY) === w),
  );
  const wayName = (w: string) =>
    w === EVERY_WAY
      ? "Every way to pay"
      : (plans.find((p) => p.id === w)?.name ?? "");

  const setDiscount = (key: string, value: Discount) => {
    setDiscounts((all) => ({ ...all, [key]: value }));
    setErrors((all) =>
      Object.fromEntries(Object.entries(all).filter(([k]) => k !== key)),
    );
  };

  function applyToAll() {
    if (forAll.value.trim() && !parseDiscount(forAll)) {
      setErrors({ all: "Enter how much to take off" });
      return;
    }
    setErrors({});
    setDiscounts((all) => ({
      ...all,
      ...Object.fromEntries(
        (products ?? []).map((p) => [discountKey(planId, p.id, null), forAll]),
      ),
    }));
  }

  async function run(kind: Working, work: () => Promise<unknown>, done: string) {
    setWorking(kind);
    try {
      await work();
      await revalidateStorefrontCatalog();
      toast.success(done);
      router.push(LIST);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
      setWorking(null);
      setConfirming(null);
    }
  }

  function save(start: boolean) {
    const found: Record<string, string> = {};
    if (!name.trim()) found.name = "Enter a name";
    if (!startsOn) found.starts = "Choose the first day";
    if (!endsOn) found.ends = "Choose the last day";
    else if (endsOn < startsOn) found.ends = "Must be on or after the first day";
    const wrong = discountErrors(discounts, products ?? []);
    Object.assign(found, wrong);
    const rules = toRules(discounts);
    if ((start || !draft) && !rules.length && !Object.keys(wrong).length)
      found.all = "Take something off at least one product";
    setErrors(found);
    const [first] = Object.keys(wrong);
    if (first) {
      // It may be for another way to pay, or inside a closed product.
      const [plan, product, option] = first.split("|");
      setWay(plan || EVERY_WAY);
      if (option) setOpen((ids) => [...ids, product]);
    }
    if (Object.keys(found).length) {
      // Once the fields it opened are on screen.
      setTimeout(() => focusFirstError(found, "sale-"));
      return;
    }
    void run(
      start ? "start" : "save",
      async () => {
        const saved = await saveSale({
          id: sale?.id,
          name: name.trim(),
          startsOn,
          endsOn,
          rules,
        });
        if (!start) return;
        try {
          await activateSale(saved.id);
        } catch (error) {
          // The draft is kept, so trying again must not make a second one.
          if (!sale) router.replace(`${LIST}/${saved.id}`);
          throw error;
        }
      },
      !start
        ? "Sale saved"
        : startsOn > formatLagosDateInput()
          ? "Sale scheduled"
          : "Sale is on",
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save(false);
      }}
      className="mx-auto min-w-0 max-w-3xl space-y-6"
    >
      <div>
        <Link
          href={LIST}
          className="inline-flex min-h-11 items-center gap-1 text-sm text-stone-600 hover:text-stone-900"
        >
          <Icon icon={ChevronLeft} className="size-4" />
          Sales
        </Link>
        <h1 className="mt-2 font-serif text-2xl text-stone-900">
          {sale ? sale.name : "New sale"}
        </h1>
        {over ? (
          <p className="mt-1 text-sm text-stone-600">
            This sale is over. Orders placed in it keep their prices.
          </p>
        ) : null}
      </div>

      <fieldset disabled={over} className="min-w-0 space-y-6">
        <section className="grid gap-4 border border-stone-200 bg-white p-4 sm:grid-cols-2">
          <AdminField
            id="sale-name"
            label="Name"
            hint="Only you see this."
            error={errors.name}
            className="sm:col-span-2"
          >
            <Input
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </AdminField>
          <AdminField id="sale-starts" label="First day" error={errors.starts}>
            <Input
              type="date"
              value={startsOn}
              onChange={(e) => setStartsOn(e.target.value)}
            />
          </AdminField>
          <AdminField
            id="sale-ends"
            label="Last day"
            hint="It ends at midnight."
            error={errors.ends}
          >
            <Input
              type="date"
              min={startsOn}
              value={endsOn}
              onChange={(e) => setEndsOn(e.target.value)}
            />
          </AdminField>
        </section>

        <section className="space-y-4 border border-stone-200 bg-white p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sale-way" className="block text-sm font-medium">
                Discounts for
              </label>
              <Select value={way} onValueChange={setWay} disabled={over}>
                <SelectTrigger id="sale-way" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[EVERY_WAY, ...plans.map((p) => p.id)].map((w) => (
                    <SelectItem key={w} value={w}>
                      {wayName(w)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {waysWithDiscounts.length ? (
                <p className="mt-1 text-xs text-stone-500">
                  Also set for: {waysWithDiscounts.map(wayName).join(", ")}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor="sale-all" className="block text-sm font-medium">
                Take off all products
              </label>
              <div className="mt-1 flex gap-2">
                <DiscountInput
                  id="sale-all"
                  what="all products"
                  discount={forAll}
                  invalid={Boolean(errors.all)}
                  onChange={setForAll}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!products}
                  onClick={applyToAll}
                >
                  Apply
                </Button>
              </div>
              {errors.all ? (
                <p id="sale-all-error" className="mt-1 text-xs text-red-700">
                  {errors.all}
                </p>
              ) : null}
            </div>
          </div>

          {loadFailed ? (
            <p role="alert" className="text-sm text-red-700">
              Could not load products. Reload the page to try again.
            </p>
          ) : !products ? (
            <p className="text-sm text-stone-500">Loading products…</p>
          ) : products.length === 0 ? (
            <p className="text-sm text-stone-500">No products have a price yet.</p>
          ) : (
            <ul className="divide-y divide-stone-100 border-t border-stone-100">
              {products.map((product) => {
                const expanded = open.includes(product.id);
                const several = product.options.length > 1;
                return (
                  <li key={product.id} className="py-4">
                    <div className="flex gap-3">
                      <OrderItemPhoto url={product.imageUrl} />
                      <div className="min-w-0 flex-1 space-y-2">
                        <Row
                          title={product.name}
                          options={product.options}
                          {...{ discounts, planId, product, errors, setDiscount }}
                        />
                        {several ? (
                          <Button
                            type="button"
                            variant="link"
                            size="sm"
                            className="-ml-3 text-stone-600"
                            aria-expanded={expanded}
                            aria-label={`${expanded ? "Hide" : product.options.length} options of ${product.name}`}
                            onClick={() =>
                              setOpen(
                                expanded
                                  ? open.filter((id) => id !== product.id)
                                  : [...open, product.id],
                              )
                            }
                          >
                            {expanded
                              ? "Hide options"
                              : `${product.options.length} options`}
                          </Button>
                        ) : null}
                        {expanded && several
                          ? product.options.map((option) => (
                              <Row
                                key={option.id}
                                title={option.label}
                                variantId={option.id}
                                options={[option]}
                                {...{ discounts, planId, product, errors, setDiscount }}
                              />
                            ))
                          : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </fieldset>

      {over ? null : (
        <div className="flex flex-wrap gap-2">
          {draft ? (
            <Button
              type="button"
              disabled={Boolean(working) || !products}
              onClick={() => save(true)}
            >
              <SpinnerButtonContent pending={working === "start"} label="Starting">
                Save and start
              </SpinnerButtonContent>
            </Button>
          ) : null}
          <Button
            type="submit"
            variant={draft ? "secondary" : "primary"}
            disabled={Boolean(working) || !products}
          >
            <SpinnerButtonContent pending={working === "save"} label="Saving">
              {draft ? "Save draft" : "Save sale"}
            </SpinnerButtonContent>
          </Button>
          {sale ? (
            <Button
              type="button"
              variant="ghost"
              disabled={Boolean(working)}
              onClick={() => setConfirming(draft ? "delete" : "end")}
            >
              {draft ? "Delete draft" : "End sale"}
            </Button>
          ) : null}
        </div>
      )}
      {sale ? (
        <ConfirmDialog
          open={confirming !== null}
          onOpenChange={(next) => {
            if (!next) setConfirming(null);
          }}
          title={confirming === "delete" ? "Delete this draft?" : "End this sale?"}
          description={
            confirming === "delete"
              ? undefined
              : "Prices go back to normal now. It cannot be started again."
          }
          confirmLabel={confirming === "delete" ? "Delete draft" : "End sale"}
          confirming={working === "end" || working === "delete"}
          destructive
          onConfirm={() =>
            confirming === "delete"
              ? run("delete", () => deleteSale(sale.id), "Draft deleted")
              : run("end", () => endSale(sale.id), "Sale ended")
          }
        />
      ) : null}
    </form>
  );
}

function priceRange(prices: number[]) {
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return low === high
    ? formatNgn(low)
    : `${formatNgn(low)} to ${formatNgn(high)}`;
}

/** A product or one of its options: what it costs, what to take off, and what it comes to. */
function Row({
  title,
  variantId = null,
  options,
  product,
  planId,
  discounts,
  errors,
  setDiscount,
}: {
  title: string;
  variantId?: string | null;
  options: SaleProduct["options"];
  product: SaleProduct;
  planId: string | null;
  discounts: Discounts;
  errors: Record<string, string>;
  setDiscount: (key: string, value: Discount) => void;
}) {
  const key = discountKey(planId, product.id, variantId);
  const now = options.map((o) => {
    const discount = discountFor(discounts, planId, product.id, o.id);
    return (discount && discounted(o.priceKobo, discount)) || o.priceKobo;
  });
  const prices = options.map((o) => o.priceKobo);
  const changed = now.some((price, i) => price !== prices[i]);
  const what = variantId ? `${product.name}, ${title}` : product.name;
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 text-sm">
      <div className="min-w-0 flex-1 basis-48">
        <p className={variantId ? "text-stone-700" : "font-medium text-stone-900"}>
          {title}
        </p>
        <p className="tabular-nums text-stone-500">
          {changed ? (
            <>
              <s>{priceRange(prices)}</s>{" "}
              <span className="font-medium text-stone-900">
                {priceRange(now)}
              </span>
            </>
          ) : (
            priceRange(prices)
          )}
        </p>
      </div>
      <div>
        <DiscountInput
          id={`sale-${key}`}
          what={what}
          discount={discounts[key] ?? NO_DISCOUNT}
          invalid={Boolean(errors[key])}
          onChange={(next) => setDiscount(key, next)}
        />
        {errors[key] ? (
          <p id={`sale-${key}-error`} className="mt-1 text-xs text-red-700">
            {errors[key]}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function DiscountInput({
  id,
  what,
  discount,
  invalid,
  onChange,
}: {
  id: string;
  what: string;
  discount: Discount;
  invalid: boolean;
  onChange: (next: Discount) => void;
}) {
  return (
    <div className="flex">
      <Input
        id={id}
        className="w-28"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        aria-label={`Take off ${what}`}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        value={discount.value}
        onChange={(e) => onChange({ ...discount, value: e.target.value })}
      />
      <div role="group" aria-label={`Unit for ${what}`} className="flex">
        {(["percent", "amount"] as const).map((unit) => (
          <Button
            key={unit}
            type="button"
            size="sm"
            variant={discount.unit === unit ? "primary" : "secondary"}
            className="h-auto min-w-10 px-2"
            aria-pressed={discount.unit === unit}
            aria-label={unit === "percent" ? "Percent" : "Naira"}
            onClick={() => onChange({ ...discount, unit })}
          >
            {unit === "percent" ? "%" : "₦"}
          </Button>
        ))}
      </div>
    </div>
  );
}
