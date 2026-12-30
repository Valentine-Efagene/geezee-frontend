"use client";

import { useReturnFocus } from "@/lib/use-return-focus";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  AVAILABILITY_OPTIONS,
  COLOUR_OPTIONS,
  LACE_OPTIONS,
  RANGE_OPTIONS,
  SORT_OPTIONS,
  TEXTURE_OPTIONS,
} from "@/lib/shop-filter-options";
import { ChevronDown as ChevronDownIcon, SlidersHorizontal } from "lucide-react";
import { CloseIcon } from "@/components/icons/close-icon";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";

type FilterState = {
  q: string;
  texture: string;
  lace: string;
  colour: string;
  sort: string;
  collection: string;
  availability: string;
};

const emptyFilters: FilterState = {
  q: "",
  texture: "",
  lace: "",
  colour: "",
  sort: "newest",
  collection: "",
  availability: "",
};

function readFilters(params: URLSearchParams): FilterState {
  return {
    q: params.get("q") ?? "",
    texture: params.get("texture") ?? "",
    lace: params.get("lace") ?? "",
    colour: params.get("colour") ?? "",
    sort: params.get("sort") ?? "newest",
    collection: params.get("collection") ?? "",
    availability: params.get("availability") ?? "",
  };
}

function filtersToParams(state: FilterState) {
  const next = new URLSearchParams();
  if (state.q) next.set("q", state.q);
  if (state.collection) next.set("collection", state.collection);
  if (state.texture) next.set("texture", state.texture);
  if (state.lace) next.set("lace", state.lace);
  if (state.colour) next.set("colour", state.colour);
  if (state.availability) next.set("availability", state.availability);
  if (state.sort && state.sort !== "newest") next.set("sort", state.sort);
  return next;
}

function ChevronDown({ className }: { className?: string }) {
  return <Icon icon={ChevronDownIcon} className={className ?? "size-3"} />;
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

function FilterMenu({
  label,
  children,
  align = "right",
}: {
  label: ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-sm px-1 py-0.5 text-sm text-stone-800 transition-colors hover:bg-stone-100/80"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        <ChevronDown className="text-stone-500" />
      </button>
      {open ? (
        <div
          className={`absolute top-full z-30 mt-2 min-w-[11rem] border border-stone-200/80 bg-background py-1 ${
            align === "right" ? "right-0" : "left-0"
          }`}
          role="menu"
        >
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}

function MenuOption({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      className={`flex w-full px-3 py-2 text-left text-sm transition-colors hover:bg-stone-100/60 ${
        active ? "text-stone-900" : "text-stone-600"
      }`}
      onClick={onClick}
    >
      {children}
    </button>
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

function FilterSheet({
  open,
  draft,
  onDraftChange,
  onClose,
  onApply,
  onClear,
}: {
  open: boolean;
  draft: FilterState;
  onDraftChange: (next: FilterState) => void;
  onClose: () => void;
  onApply: () => void;
  onClear: () => void;
}) {
  const returnFocus = useReturnFocus();
  const set = (patch: Partial<FilterState>) =>
    onDraftChange({ ...draft, ...patch });

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          id="shop-filter-sheet"
          aria-describedby={undefined}
          {...returnFocus}
          className="fixed inset-0 z-50 flex h-[100dvh] flex-col bg-background px-4 pb-6 pt-4 focus:outline-none lg:hidden"
        >
        <div className="flex items-center justify-between">
          <Dialog.Title className="font-serif text-2xl text-stone-900">
            Filter
          </Dialog.Title>
          <Button
            type="button"
            variant="icon"
            size="iconMd"
            aria-label="Close filters"
            onClick={onClose}
          >
            <CloseIcon />
          </Button>
        </div>

        <div className="mt-8 flex-1 space-y-8 overflow-y-auto">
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
              Availability
            </p>
            <div className="mt-3 border-b border-stone-200 pb-4">
              <FilterSegment
                options={AVAILABILITY_OPTIONS}
                value={draft.availability}
                onChange={(availability) => set({ availability })}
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
                      <ColourSwatch
                        swatch={opt.swatch}
                        hollow={!opt.value}
                      />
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

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-stone-200 pt-4">
          <Button
            type="button"
            variant="link"
            size="sm"
            className="px-0"
            onClick={onClear}
          >
            Clear
          </Button>
          <Button
            type="button"
            fullWidth
            className="min-w-[10rem] flex-1"
            onClick={onApply}
          >
            Show pieces
          </Button>
        </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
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
  const colourLabel =
    COLOUR_OPTIONS.find((c) => c.value === active.colour)?.label ?? "All";
  const sortLabel =
    SORT_OPTIONS.find((s) => s.value === active.sort)?.label ?? "Newest";
  function push(state: FilterState) {
    const q = filtersToParams(state).toString();
    router.push(q ? `/shop?${q}` : "/shop");
  }

  function patch(partial: Partial<FilterState>) {
    push({ ...active, ...partial });
  }

  function openSheet() {
    setDraft(readFilters(params));
    setSheetOpen(true);
  }

  function applySheet() {
    push(draft);
    setSheetOpen(false);
  }

  function clearSheet() {
    setDraft(emptyFilters);
  }

  const hasActiveFilters =
    Boolean(active.q) ||
    Boolean(active.texture) ||
    Boolean(active.lace) ||
    Boolean(active.colour) ||
    Boolean(active.collection) ||
    Boolean(active.availability) ||
    active.sort !== "newest";

  return (
    <>
      <div className="mt-8 border-y border-stone-200 py-4">
        <div className="hidden flex-col gap-4 lg:flex lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 xl:gap-x-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
                Range
              </span>
              <FilterSegment
                options={RANGE_OPTIONS}
                value={active.collection}
                onChange={(collection) => patch({ collection })}
              />
            </div>
            <span className="hidden h-4 w-px bg-stone-200 lg:block" aria-hidden />
            <FilterSegment
              options={TEXTURE_OPTIONS}
              value={active.texture}
              onChange={(texture) => patch({ texture })}
            />
            <span className="hidden h-4 w-px bg-stone-200 xl:block" aria-hidden />
            <FilterSegment
              options={LACE_OPTIONS}
              value={active.lace}
              onChange={(lace) => patch({ lace })}
            />
            <span className="hidden h-4 w-px bg-stone-200 xl:block" aria-hidden />
            <FilterSegment
              options={AVAILABILITY_OPTIONS}
              value={active.availability}
              onChange={(availability) => patch({ availability })}
            />
          </div>
          <div className="flex items-center gap-6">
            <FilterMenu
              label={
                <span>
                  <span className="text-stone-500">Colour</span>{" "}
                  <span>{colourLabel}</span>
                </span>
              }
            >
              {(close) =>
                COLOUR_OPTIONS.map((opt) => (
                  <MenuOption
                    key={opt.value || "all"}
                    active={active.colour === opt.value}
                    onClick={() => {
                      patch({ colour: opt.value });
                      close();
                    }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <ColourSwatch swatch={opt.swatch} hollow={!opt.value} />
                      {opt.label}
                    </span>
                  </MenuOption>
                ))
              }
            </FilterMenu>
            <FilterMenu
              label={
                <span>
                  <span className="text-stone-500">Sort</span>{" "}
                  <span>{sortLabel}</span>
                </span>
              }
            >
              {(close) =>
                SORT_OPTIONS.map((opt) => (
                  <MenuOption
                    key={opt.value}
                    active={active.sort === opt.value}
                    onClick={() => {
                      patch({ sort: opt.value });
                      close();
                    }}
                  >
                    {opt.label}
                  </MenuOption>
                ))
              }
            </FilterMenu>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 lg:hidden">
          <Button
            type="button"
            variant="link"
            size="sm"
            className="px-0 text-stone-900 decoration-stone-900/40"
            aria-expanded={sheetOpen}
            aria-controls="shop-filter-sheet"
            onClick={openSheet}
          >
            <Icon icon={SlidersHorizontal} className="mr-1.5 inline size-4" />
            Filter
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
      </div>

      <div className="mt-6 hidden justify-end lg:flex">
        <p className="text-xs text-stone-500">
          {pieceCount} {pieceCount === 1 ? "piece" : "pieces"}
        </p>
      </div>

      <FilterSheet
        open={sheetOpen}
        draft={draft}
        onDraftChange={setDraft}
        onClose={() => setSheetOpen(false)}
        onApply={applySheet}
        onClear={clearSheet}
      />
    </>
  );
}