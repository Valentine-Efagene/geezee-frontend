"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminField } from "@/components/admin/admin-field";
import { OrderItemPhoto } from "@/components/order-item-photo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlainLink } from "@/components/ui/plain-link";
import { DeliveriesSkeleton } from "@/components/ui/skeleton-layouts";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { fetchToStock, recordStockArrived, type ToStock } from "@/lib/admin-to-stock";
import { formatNgn } from "@/lib/format";
import { formatLagosDate } from "@/lib/lagos-time";
import { revalidateStorefrontCatalog } from "@/lib/revalidate-catalog-client";
import { useLiveRefresh } from "@/lib/use-live-refresh";

export default function AdminToStockPage() {
  const [wanted, setWanted] = useState<ToStock[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchToStock()
      .then(setWanted)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Could not load this list"),
      );
  }, []);

  const changedHere = useLiveRefresh(
    wanted ? "to-stock" : null,
    fetchToStock,
    setWanted,
  );

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-stone-900">To stock</h1>
        <p className="mt-1 text-sm text-stone-600">
          Pieces customers have paid towards. Whoever paid first gets theirs
          first.
        </p>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : !wanted ? (
        <DeliveriesSkeleton />
      ) : wanted.length === 0 ? (
        <p className="border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">
          Nobody is waiting for a pre-order.
        </p>
      ) : (
        <ul className="space-y-3">
          {wanted.map((item) => (
            <li
              key={item.variantId}
              className="border border-stone-200 bg-white p-4 text-sm text-stone-700"
            >
              <div className="flex gap-3">
                <OrderItemPhoto url={item.imageUrl} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <PlainLink
                      href={`/admin/catalog/${item.productId}/edit`}
                      tone="emphasis"
                      size="md"
                    >
                      {item.productName}
                    </PlainLink>
                    <p className="font-medium text-stone-900">
                      {item.slots} {item.slots === 1 ? "person" : "people"}{" "}
                      waiting
                    </p>
                  </div>
                  <p>
                    {item.variantLabel}
                    {item.comingSoon ? " · Coming soon" : ""}
                  </p>
                  <p className="text-stone-500">
                    {formatNgn(item.paidKobo)} paid,{" "}
                    {formatNgn(item.outstandingKobo)} left · {item.fullyPaid}{" "}
                    fully paid · since {formatLagosDate(item.waitingSince)}
                  </p>
                </div>
              </div>
              <ArrivedForm
                item={item}
                onArrived={async () => {
                  changedHere();
                  setWanted(await fetchToStock());
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ArrivedForm({
  item,
  onArrived,
}: {
  item: ToStock;
  onArrived: () => Promise<void>;
}) {
  const [quantity, setQuantity] = useState(String(item.slots));
  const [problem, setProblem] = useState<string>();
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const count = /^\d{1,5}$/.test(quantity.trim()) ? Number(quantity) : 0;
    if (count < 1 || count > 10_000) {
      setProblem("Enter a number from 1 to 10,000");
      return;
    }
    setProblem(undefined);
    setSaving(true);
    try {
      const { toPreOrders, onSale } = await recordStockArrived(
        item.variantId,
        count,
      );
      toast.success(
        `${toPreOrders} set aside for pre-orders${onSale ? `, ${onSale} added to stock` : ""}`,
      );
      await revalidateStorefrontCatalog();
      await onArrived();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(e) => void save(e)}
      className="mt-4 flex flex-wrap items-start gap-3 border-t border-stone-100 pt-4"
    >
      <AdminField
        id={`arrived-${item.variantId}`}
        label="How many arrived"
        error={problem}
        className="w-40"
      >
        <Input
          inputMode="numeric"
          autoComplete="off"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </AdminField>
      <Button type="submit" size="sm" className="mt-6" disabled={saving}>
        <SpinnerButtonContent pending={saving} label="Saving">
          Stock arrived
        </SpinnerButtonContent>
      </Button>
    </form>
  );
}
