"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { CloseIcon } from "@/components/icons/close-icon";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { isCancelled } from "@/lib/order-status";
import type { CustomerOrder } from "@/lib/orders";

export type DashboardOrderFilterState = {
  status: "" | CustomerOrder["status"];
  sort: "newest" | "oldest";
};

export const defaultDashboardOrderFilters: DashboardOrderFilterState = {
  status: "",
  sort: "newest",
};

const STATUS_OPTIONS: { value: DashboardOrderFilterState["status"]; label: string }[] =
  [
    { value: "", label: "All statuses" },
    { value: "paid", label: "Paid" },
    { value: "part_paid", label: "Part paid" },
    { value: "placed", label: "Pending payment" },
    { value: "cancelled", label: "Cancelled" },
  ];

const SORT_OPTIONS: { value: DashboardOrderFilterState["sort"]; label: string }[] =
  [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
  ];

export function applyDashboardOrderFilters(
  orders: CustomerOrder[],
  filters: DashboardOrderFilterState,
): CustomerOrder[] {
  let list = filters.status
    ? orders.filter(
        (o) => (isCancelled(o) ? "cancelled" : o.status) === filters.status,
      )
    : [...orders];
  list.sort((a, b) => {
    const ta = new Date(a.createdAt).getTime();
    const tb = new Date(b.createdAt).getTime();
    return filters.sort === "oldest" ? ta - tb : tb - ta;
  });
  return list;
}

function countForDraft(
  orders: CustomerOrder[],
  draft: DashboardOrderFilterState,
): number {
  return applyDashboardOrderFilters(orders, draft).length;
}

function segmentButtonClass(active: boolean) {
  return [
    "text-sm rounded-none px-1 py-0.5 transition-colors",
    active
      ? "text-stone-900 underline decoration-stone-900 underline-offset-[6px]"
      : "text-stone-500 hover:bg-stone-100/80 hover:text-stone-900",
  ].join(" ");
}


type Props = {
  orders: CustomerOrder[];
  value: DashboardOrderFilterState;
  onChange: (next: DashboardOrderFilterState) => void;
};

export function DashboardOrderFilters({ orders, value, onChange }: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState(value);

  const visibleCount = useMemo(
    () => applyDashboardOrderFilters(orders, value).length,
    [orders, value],
  );
  const draftCount = useMemo(
    () => countForDraft(orders, draft),
    [orders, draft],
  );

  const hasActiveFilters =
    Boolean(value.status) || value.sort !== "newest";

  function openSheet() {
    setDraft(value);
    setSheetOpen(true);
  }

  function applySheet() {
    onChange(draft);
    setSheetOpen(false);
  }

  if (orders.length === 0) return null;

  return (
    <>
      <div className="mt-3 flex items-center justify-between gap-4 border-y border-stone-200 py-3">
        <Button
          type="button"
          variant="link"
          size="sm"
          className="px-0 text-stone-900"
          onClick={openSheet}
        >
          <Icon icon={SlidersHorizontal} className="mr-1.5 inline size-4" />
          Filter &amp; sort
          {hasActiveFilters ? (
            <span className="ml-1 text-stone-500">· on</span>
          ) : null}
        </Button>
        <p className="text-xs text-stone-500">
          {visibleCount} {visibleCount === 1 ? "order" : "orders"}
        </p>
      </div>

      <Sheet
        open={sheetOpen}
        onOpenChange={(open) => {
          if (open) setDraft(value);
          setSheetOpen(open);
        }}
      >
        <SheetContent
          side="left"
          className="flex h-full w-full flex-col gap-0 p-0 sm:max-w-[22rem]"
        >
          <SheetHeader className="shrink-0 flex-row items-center justify-between border-b border-stone-200 px-5 py-5 sm:px-6">
            <SheetTitle className="text-left">Filter &amp; sort</SheetTitle>
            <SheetDescription className="sr-only">
              Filter order history by status and sort order
            </SheetDescription>
            <SheetClose asChild>
              <Button
                type="button"
                variant="icon"
                size="iconMd"
                aria-label="Close filters"
              >
                <CloseIcon />
              </Button>
            </SheetClose>
          </SheetHeader>

          <div className="min-h-0 flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-6">
            <section>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
                Status
              </p>
              <ul className="mt-3 flex flex-col gap-1 border-b border-stone-200 pb-4">
                {STATUS_OPTIONS.map((opt) => {
                  const active = draft.status === opt.value;
                  return (
                    <li key={opt.value || "all"}>
                      <button
                        type="button"
                        className={segmentButtonClass(active)}
                        onClick={() =>
                          setDraft((d) => ({ ...d, status: opt.value }))
                        }
                      >
                        {opt.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
                Sort
              </p>
              <ul className="mt-3 flex flex-col gap-1">
                {SORT_OPTIONS.map((opt) => {
                  const active = draft.sort === opt.value;
                  return (
                    <li key={opt.value}>
                      <button
                        type="button"
                        className={segmentButtonClass(active)}
                        onClick={() =>
                          setDraft((d) => ({ ...d, sort: opt.value }))
                        }
                      >
                        {opt.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <SheetFooter className="shrink-0 border-t border-stone-200 px-5 py-4 sm:px-6">
            <div className="flex w-full items-center justify-between gap-4">
              <Button
                type="button"
                variant="link"
                size="sm"
                className="px-0"
                onClick={() =>
                  setDraft({ ...defaultDashboardOrderFilters })
                }
              >
                Clear all
              </Button>
              <Button
                type="button"
                className="min-w-[10rem] flex-1"
                onClick={applySheet}
              >
                Show {draftCount} {draftCount === 1 ? "order" : "orders"}
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}