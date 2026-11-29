"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  COLOUR_OPTIONS,
  LACE_OPTIONS,
  RANGE_OPTIONS,
  SORT_OPTIONS,
  TEXTURE_OPTIONS,
} from "@/lib/shop-filter-options";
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

type FilterState = {
  texture: string;
  lace: string;
  colour: string;
  sort: string;
  collection: string;
};

const emptyFilters: FilterState = {
  texture: "",
  lace: "",
  colour: "",
  sort: "newest",
  collection: "",
};

function readFilters(params: URLSearchParams): FilterState {
  return {
    texture: params.get("texture") ?? "",
    lace: params.get("lace") ?? "",
    colour: params.get("colour") ?? "",
    sort: params.get("sort") ?? "newest",
    collection: params.get("collection") ?? "",
  };
}

function filtersToParams(state: FilterState) {
  const next = new URLSearchParams();
  if (state.collection) next.set("collection", state.collection);
  if (state.texture) next.set("texture", state.texture);
  if (state.lace) next.set("lace", state.lace);
  if (state.colour) next.set("colour", state.colour);
  if (state.sort && state.sort !== "newest") next.set("sort", state.sort);
  return next;
}

function segmentButtonClass(active: boolean) {
  return [
    "text-sm capitalize rounded-sm px-1 py-0.5 transition-colors",
    active
      ? "text-stone-900 underline decoration-stone-900 underline-offset-[6px]"
      : "text-stone-500 hover:bg-stone-100/80 hover:text-stone-900",
  ].join(" ");
}

function FilterSegment({
  options,
  value,
  onChange,
}: {
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <li key={opt.value || "all"}>
            <button
              type="button"
              className={segmentButtonClass(active)}
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
            >
              {opt.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function ColourSwatch({
  swatch,
  hollow,
}: {
  swatch: string | null;
  hollow?: boolean;
}) {
  if (hollow || !swatch) {
    return (
      <span
        className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-stone-300 bg-transparent"
        aria-hidden
      />
    );
  }
  return (
    <span
      className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-stone-200/80"
      style={{ backgroundColor: swatch }}
      aria-hidden
    />
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M5 5l10 10M15 5L5 15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FilterSheetBody({
  draft,
  onDraftChange,
}: {
  draft: FilterState;
  onDraftChange: (next: FilterState) => void;
}) {
  const set = (patch: Partial<FilterState>) =>
    onDraftChange({ ...draft, ...patch });

  return (
    <div className="flex-1 space-y-8 overflow-y-auto px-5 pb-6 pt-2 sm:px-6">
      <section>
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
          Range
        </p>
        <div className="mt-3 border-b border-stone-200 pb-4">
          <FilterSegment
            options={RANGE_OPTIONS}
            value={draft.collection}
            onChange={(collection) => set({ collection })}
          />
        </div>
      </section>
      <section>
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
          Texture
        </p>
        <div className="mt-3 border-b border-stone-200 pb-4">
          <FilterSegment
            options={TEXTURE_OPTIONS}
            value={draft.texture}
            onChange={(texture) => set({ texture })}
          />
        </div>
      </section>
      <section>
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
          Lace
        </p>
        <div className="mt-3 border-b border-stone-200 pb-4">
          <FilterSegment
            options={LACE_OPTIONS}
            value={draft.lace}
            onChange={(lace) => set({ lace })}
          />
        </div>
      </section>
      <section>
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
          Sort
        </p>
        <div className="mt-3 border-b border-stone-200 pb-4">
          <FilterSegment
            options={SORT_OPTIONS}
            value={draft.sort}
            onChange={(sort) => set({ sort })}
          />
        </div>
      </section>
      <section>
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
          Colour
        </p>
        <ul className="mt-3 space-y-3">
          {COLOUR_OPTIONS.map((opt) => {
            const active = draft.colour === opt.value;
            return (
              <li key={opt.value || "all"}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-sm px-1 py-1 text-left text-sm text-stone-800 transition-colors hover:bg-stone-100/80"
                  onClick={() => set({ colour: opt.value })}
                >
                  <ColourSwatch swatch={opt.swatch} hollow={!opt.value} />
                  <span
                    className={
                      active
                        ? "underline decoration-stone-900 underline-offset-4"
                        : undefined
                    }
                  >
                    {opt.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

type ShopFiltersProps = {
  pieceCount: number;
};

export function ShopFilters({ pieceCount }: ShopFiltersProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<FilterState>(() => readFilters(params));

  const active = readFilters(params);
  const rangeLabel =
    RANGE_OPTIONS.find((r) => r.value === active.collection)?.label ?? "All";

  function push(state: FilterState) {
    const q = filtersToParams(state).toString();
    router.push(q ? `/shop?${q}` : "/shop");
  }

  function openSheet() {
    setDraft(readFilters(params));
    setSheetOpen(true);
  }

  function applySheet() {
    push(draft);
    setSheetOpen(false);
  }

  function clearDraft() {
    setDraft(emptyFilters);
  }

  const hasActiveFilters =
    Boolean(active.texture) ||
    Boolean(active.lace) ||
    Boolean(active.colour) ||
    Boolean(active.collection) ||
    active.sort !== "newest";

  return (
    <>
      <div className="mt-8 flex items-center justify-between gap-4 border-y border-stone-200 py-4">
        <Button
          type="button"
          variant="link"
          size="sm"
          className="px-0 text-stone-900 decoration-stone-900/40"
          onClick={openSheet}
        >
          Filter &amp; sort
          {active.collection ? (
            <span className="ml-1 text-stone-500">· {rangeLabel}</span>
          ) : hasActiveFilters ? (
            <span className="ml-1 text-stone-500">· on</span>
          ) : null}
        </Button>
        <p className="text-xs text-stone-500">
          {pieceCount} {pieceCount === 1 ? "piece" : "pieces"}
        </p>
      </div>

      <Sheet
        open={sheetOpen}
        onOpenChange={(open) => {
          if (open) setDraft(readFilters(params));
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
              Refine the shop by range, texture, lace, colour, and sort order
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

          <FilterSheetBody draft={draft} onDraftChange={setDraft} />

          <SheetFooter className="shrink-0 border-t border-stone-200 px-5 py-4 sm:px-6">
            <div className="flex w-full items-center justify-between gap-4">
              <Button
                type="button"
                variant="link"
                size="sm"
                className="px-0"
                onClick={clearDraft}
              >
                Clear all
              </Button>
              <Button
                type="button"
                className="min-w-[10rem] flex-1"
                onClick={applySheet}
              >
                Show {pieceCount} {pieceCount === 1 ? "piece" : "pieces"}
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}