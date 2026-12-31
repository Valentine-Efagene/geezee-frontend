import { Skeleton, SkeletonText } from "@/components/ui/skeleton";

function LoadingSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0" role="status" aria-busy="true" aria-label={label}>
      {children}
    </div>
  );
}

function TableBodySkeleton({
  rows,
  cols,
}: {
  rows: number;
  cols: number;
}) {
  return (
    <div className="divide-y divide-stone-100 px-4 py-2">
      <div
        className="grid gap-4 py-2"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: cols }, (_, i) => (
          <SkeletonText key={i} width="w-full" className="h-3" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div
          key={r}
          className="grid gap-4 py-3"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }, (_, c) => (
            <SkeletonText
              key={c}
              width={c === 0 ? "w-4/5" : "w-full"}
              className="h-3.5"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function FormFieldSkeleton({ tall }: { tall?: boolean }) {
  return (
    <div className="block space-y-2 text-sm">
      <SkeletonText width="w-32" className="h-3" />
      <Skeleton className={tall ? "h-24 w-full" : "h-10 w-full"} />
    </div>
  );
}

export function AdminCatalogGridSkeleton() {
  return (
    <LoadingSection label="Loading catalog">
      <ul className="mt-6 grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <li
            key={i}
            className="flex min-w-0 flex-col overflow-hidden border border-stone-200 bg-white"
          >
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="space-y-3 p-4">
              <SkeletonText width="w-3/4" className="h-4" />
              <SkeletonText width="w-full" />
              <Skeleton className="h-5 w-20" />
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </LoadingSection>
  );
}

export function AdminProductEditSkeleton() {
  return (
    <LoadingSection label="Loading product">
      <SkeletonText width="w-32" className="mb-4" />
      <Skeleton className="h-8 w-2/3 max-w-md" />
      <div className="mt-3 flex gap-2">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-28" />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-8">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-3 border border-stone-200 bg-white p-6">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ))}
        </div>
        <aside className="space-y-4">
          <Skeleton className="aspect-[3/4] w-full border border-stone-200" />
          <Skeleton className="h-32 w-full border border-stone-200" />
        </aside>
      </div>
    </LoadingSection>
  );
}

export function AdminOrdersTableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <LoadingSection label="Loading orders">
      <div className="overflow-hidden border border-stone-200 bg-white">
        <div className="border-b border-stone-100 px-4 py-3">
          <Skeleton className="h-4 w-28" />
        </div>
        <TableBodySkeleton rows={rows} cols={6} />
      </div>
    </LoadingSection>
  );
}

export function FinanceOrdersTableSkeleton() {
  return (
    <LoadingSection label="Loading paid orders">
      <div className="overflow-hidden border border-stone-200 bg-white">
        <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
        <TableBodySkeleton rows={10} cols={8} />
      </div>
    </LoadingSection>
  );
}

export function DeliveriesSkeleton() {
  return (
    <LoadingSection label="Loading deliveries">
      <div className="space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3 border border-stone-200 bg-white p-4">
            <Skeleton className="h-4 w-40" />
            <SkeletonText width="w-2/3" />
            <SkeletonText width="w-1/2" />
          </div>
        ))}
      </div>
    </LoadingSection>
  );
}

export function AdminOrderDetailSkeleton() {
  return (
    <LoadingSection label="Loading order">
      <div className="mx-auto min-w-0 max-w-3xl space-y-8">
        <SkeletonText width="w-16" />
        <Skeleton className="h-8 w-48" />
        <SkeletonText width="w-32" />
        {Array.from({ length: 3 }, (_, i) => (
          <section
            key={i}
            className="space-y-3 border border-stone-200 bg-white p-4"
          >
            <Skeleton className="h-4 w-36" />
            <SkeletonText />
            <SkeletonText width="w-2/3" />
            <SkeletonText width="w-1/2" />
          </section>
        ))}
      </div>
    </LoadingSection>
  );
}

export function AdminSettingsFormSkeleton() {
  return (
    <LoadingSection label="Loading settings">
      <div className="mx-auto max-w-xl space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <SkeletonText width="w-full" />
          <SkeletonText width="w-4/5" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 6 }, (_, i) => (
            <FormFieldSkeleton key={i} tall={i === 3} />
          ))}
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
    </LoadingSection>
  );
}

export function FinanceSummarySkeleton({ cards = 4, lines = 1 }: { cards?: number; lines?: number }) {
  return (
    <LoadingSection label="Loading finance summary">
      <section className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: cards }, (_, i) => (
          <div
            key={i}
            className="space-y-3 border border-stone-200 bg-white p-4 shadow-sm shadow-stone-900/5"
          >
            <SkeletonText width="w-2/3" className="h-3" />
            {Array.from({ length: lines }, (_, line) => (
              <div key={line} className="space-y-3">
                <Skeleton className="h-8 w-32" />
                <SkeletonText width="w-full" />
              </div>
            ))}
          </div>
        ))}
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="border border-stone-200 bg-white p-4">
          <Skeleton className="h-4 w-40" />
          <ul className="mt-6 flex items-end justify-between gap-2">
            {Array.from({ length: 7 }, (_, i) => (
              <li key={i} className="flex flex-1 flex-col items-center gap-2">
                <Skeleton
                  className="w-full max-w-12"
                  style={{ height: `${32 + (i % 3) * 24}px` }}
                />
                <Skeleton className="h-2 w-8" />
              </li>
            ))}
          </ul>
        </section>
        <section className="border border-stone-200 bg-white p-4">
          <Skeleton className="h-4 w-32" />
          <ul className="mt-4 space-y-4">
            {Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="flex justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-2">
                  <SkeletonText width="w-3/4" />
                  <SkeletonText width="w-1/2" className="h-3" />
                </div>
                <Skeleton className="h-4 w-16 shrink-0" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </LoadingSection>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <LoadingSection label="Loading dashboard">
      <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-6">
          <div className="space-y-2">
            <SkeletonText width="w-16" className="h-3" />
            <Skeleton className="h-10 w-56" />
          </div>
          <SkeletonText width="w-48" className="h-8" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="space-y-2 border border-stone-200 bg-white p-4"
            >
              <SkeletonText width="w-2/3" className="h-3" />
              <Skeleton className="h-8 w-24" />
              <SkeletonText width="w-full" className="h-3" />
            </div>
          ))}
        </div>
        <div className="grid gap-8 xl:grid-cols-[1fr_280px]">
          <div className="overflow-hidden border border-stone-200 bg-white">
            <div className="border-b border-stone-100 px-4 py-3">
              <Skeleton className="h-4 w-28" />
            </div>
            <TableBodySkeleton rows={6} cols={6} />
          </div>
          <aside className="space-y-4">
            {Array.from({ length: 3 }, (_, i) => (
              <div
                key={i}
                className="space-y-3 border border-stone-200 bg-white p-4"
              >
                <SkeletonText width="w-24" className="h-3" />
                <SkeletonText />
                <SkeletonText width="w-4/5" />
              </div>
            ))}
          </aside>
        </div>
      </div>
    </LoadingSection>
  );
}

export function WaitlistTableSkeleton() {
  return (
    <LoadingSection label="Loading waitlist">
      <div className="max-w-full overflow-x-auto border border-stone-200">
        <TableBodySkeleton rows={6} cols={5} />
      </div>
    </LoadingSection>
  );
}

export function AuthFormSkeleton({ label = "Loading form" }: { label?: string }) {
  return (
    <LoadingSection label={label}>
      <div className="mx-auto w-full max-w-md space-y-5 px-4 py-16">
        <Skeleton className="h-8 w-40" />
        <SkeletonText width="w-48" />
        <FormFieldSkeleton />
        <FormFieldSkeleton />
        <Skeleton className="h-11 w-full" />
      </div>
    </LoadingSection>
  );
}

export function AdminTemplatesSkeleton({
  label = "Loading templates",
}: {
  label?: string;
}) {
  return (
    <LoadingSection label={label}>
      <SkeletonText width="w-20" />
      <Skeleton className="mt-3 h-8 w-56" />
      <SkeletonText width="w-72" className="mt-2" />
      <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,240px)_1fr]">
        <div className="divide-y divide-stone-200 border border-stone-200 bg-white">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="space-y-2 px-4 py-3">
              <SkeletonText width="w-3/4" />
              <SkeletonText width="w-1/2" className="h-3" />
            </div>
          ))}
        </div>
        <div className="space-y-4 border border-stone-200 bg-white p-5">
          <FormFieldSkeleton />
          <FormFieldSkeleton tall />
          <FormFieldSkeleton tall />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </LoadingSection>
  );
}

export function ShopPageSkeleton() {
  return (
    <LoadingSection label="Loading shop">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Skeleton className="h-9 w-40" />
        <SkeletonText width="w-64" className="mt-3 h-4" />
        <div className="mt-8 flex flex-wrap gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-9 w-24" />
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:mt-8 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[3/4] w-full" />
              <SkeletonText width="w-3/4" />
              <SkeletonText width="w-1/2" className="h-3" />
            </div>
          ))}
        </div>
      </div>
    </LoadingSection>
  );
}

export function CheckoutSkeleton({ lines }: { lines: number }) {
  return (
    <LoadingSection label="Loading checkout">
      <div className="mx-auto max-w-lg px-4 py-10 lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-12">
        <div className="mb-8 space-y-4 border border-stone-200 bg-white p-5 lg:order-last lg:mb-0">
          <Skeleton className="h-5 w-32" />
          {Array.from({ length: lines }, (_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-20 w-16 shrink-0" />
              <div className="flex-1 space-y-2">
                <SkeletonText width="w-3/4" />
                <SkeletonText width="w-1/2" />
              </div>
              <SkeletonText width="w-16" />
            </div>
          ))}
        </div>
        <div>
          <Skeleton className="h-9 w-40" />
          <SkeletonText width="w-64" className="mt-3" />
          <div className="mt-8 space-y-4">
            {Array.from({ length: 5 }, (_, i) => (
              <FormFieldSkeleton key={i} />
            ))}
            <FormFieldSkeleton tall />
          </div>
          <Skeleton className="mt-8 h-11 w-full" />
        </div>
      </div>
    </LoadingSection>
  );
}

/** The order's number, steps, items and address, in the shape they load in. */
function OrderCardSkeleton() {
  return (
    <div className="mt-8 space-y-6 border border-stone-200 bg-white p-6">
      <div className="space-y-3">
        <SkeletonText width="w-28" />
        <Skeleton className="h-8 w-36" />
      </div>
      {Array.from({ length: 2 }, (_, i) => (
        <div key={i} className="flex justify-between gap-4">
          <SkeletonText width="w-1/2" />
          <SkeletonText width="w-16" />
        </div>
      ))}
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

export function TrackedOrderSkeleton() {
  return (
    <LoadingSection label="Loading your order">
      <OrderCardSkeleton />
    </LoadingSection>
  );
}

export function CheckoutCompleteSkeleton() {
  return (
    <LoadingSection label="Confirming order">
      <OrderCardSkeleton />
    </LoadingSection>
  );
}

export function FinanceJournalListSkeleton() {
  return (
    <LoadingSection label="Loading journal">
      <ul className="divide-y divide-stone-100 border border-stone-200 bg-white">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="flex justify-between gap-4 px-4 py-4">
            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonText width="w-2/3" />
              <SkeletonText width="w-1/3" className="h-3" />
            </div>
            <Skeleton className="h-4 w-20 shrink-0" />
          </li>
        ))}
      </ul>
    </LoadingSection>
  );
}

/** Product cards, for lists loaded in the browser. */
export function ProductGridSkeleton({ label }: { label: string }) {
  return (
    <LoadingSection label={label}>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square w-full" />
            <SkeletonText width="w-3/4" />
            <SkeletonText width="w-1/2" className="h-3" />
          </div>
        ))}
      </div>
    </LoadingSection>
  );
}

export function OrderReviewsSkeleton() {
  return (
    <LoadingSection label="Loading your reviews">
      <div className="mt-3 space-y-3">
        <SkeletonText width="w-40" />
        <Skeleton className="h-9 w-32" />
      </div>
    </LoadingSection>
  );
}
