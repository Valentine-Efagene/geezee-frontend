"use client";

import { useReturnFocus } from "@/lib/use-return-focus";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import {
  AVAILABILITY_OPTIONS,
  COLOUR_OPTIONS,
  LACE_OPTIONS,
  RANGE_OPTIONS,
  SORT_OPTIONS,
  TEXTURE_OPTIONS,
} from "@/lib/shop-filter-options";
import {
  emptyFilters,
  filtersToParams,
  hasFilters,
  priceLabel,
  readFilters,
  wholeNaira,
  type FilterState,
} from "@/lib/shop-filters";
import { ChevronDown as ChevronDownIcon, SlidersHorizontal } from "lucide-react";
import { CloseIcon } from "@/components/icons/close-icon";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
      {children}
    </p>
  );
}

function FilterSegment({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <ul
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-x-4 gap-y-1"
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <li key={opt.value || "all"} role="presentation">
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
  role = "menu",
}: {
  label: ReactNode;
  role?: "menu" | "group";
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
          role={role}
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

/** Prices are in naira, whatever currency the shopper browses in: that is what they pay. */
function PriceFields({
  min,
  max,
  onChange,
}: {
  min: string;
  max: string;
  onChange: (price: { min: string; max: string }) => void;
}) {
  const id = useId();
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label htmlFor={`${id}-min`} className="text-xs text-stone-600">
          From (₦)
        </label>
        <Input
          id={`${id}-min`}
          className="mt-1"
          inputMode="numeric"
          autoComplete="off"
          value={min}
          onChange={(e) => onChange({ min: wholeNaira(e.target.value), max })}
        />
      </div>
      <div>
        <label htmlFor={`${id}-max`} className="text-xs text-stone-600">
          To (₦)
        </label>
        <Input
          id={`${id}-max`}
          className="mt-1"
          inputMode="numeric"
          autoComplete="off"
          value={max}
          onChange={(e) => onChange({ min, max: wholeNaira(e.target.value) })}
        />
      </div>
    </div>
  );
}

function PriceForm({
  min,
  max,
  onApply,
}: {
  min: string;
  max: string;
  onApply: (price: { min: string; max: string }) => void;
}) {
  const [price, setPrice] = useState({ min, max });
  return (
    <form
      className="w-64 space-y-3 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(price);
      }}
    >
      <PriceFields {...price} onChange={setPrice} />
      <Button type="submit" size="sm" fullWidth>
        Show prices
      </Button>
    </form>
  );
}

function SheetSection({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section>
      <GroupLabel>{label}</GroupLabel>
      <div className="mt-3 border-b border-stone-200 pb-4">{children}</div>
    </section>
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
  lengths,
  onDraftChange,
  onClose,
  onApply,
  onClear,
}: {
  open: boolean;
  draft: FilterState;
  lengths: LengthOption[];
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
            Filter &amp; sort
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
          <SheetSection label="Sort">
            <FilterSegment
              label="Sort"
              options={SORT_OPTIONS}
              value={draft.sort}
              onChange={(sort) => set({ sort })}
            />
          </SheetSection>
          <SheetSection label="Range">
            <FilterSegment
              label="Range"
              options={RANGE_OPTIONS}
              value={draft.collection}
              onChange={(collection) => set({ collection })}
            />
          </SheetSection>
          <SheetSection label="Texture">
            <FilterSegment
              label="Texture"
              options={TEXTURE_OPTIONS}
              value={draft.texture}
              onChange={(texture) => set({ texture })}
            />
          </SheetSection>
          {lengths.length > 1 ? (
            <SheetSection label="Length">
              <FilterSegment
                label="Length"
                options={lengths}
                value={draft.length}
                onChange={(length) => set({ length })}
              />
            </SheetSection>
          ) : null}
          <SheetSection label="Price">
            <PriceFields min={draft.min} max={draft.max} onChange={set} />
          </SheetSection>
          <SheetSection label="Lace">
            <FilterSegment
              label="Lace"
              options={LACE_OPTIONS}
              value={draft.lace}
              onChange={(lace) => set({ lace })}
            />
          </SheetSection>
          <SheetSection label="Availability">
            <FilterSegment
              label="Availability"
              options={AVAILABILITY_OPTIONS}
              value={draft.availability}
              onChange={(availability) => set({ availability })}
            />
          </SheetSection>
          <section>
            <GroupLabel>Colour</GroupLabel>
            <ul className="mt-3 space-y-3" aria-label="Colour">
              {COLOUR_OPTIONS.map((opt) => {
                const active = draft.colour === opt.value;
                return (
                  <li key={opt.value || "all"}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-3 rounded-sm px-1 py-1 text-left text-sm text-stone-800 transition-colors hover:bg-stone-100/80"
                      aria-pressed={active}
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

type LengthOption = { value: string; label: string };

type ShopFiltersProps = {
  pieceCount: number;
  /** In inches. Empty when the API could not say. */
  lengths: number[];
};

export function ShopFilters({ pieceCount, lengths }: ShopFiltersProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<FilterState>(emptyFilters);

  const active = readFilters((key) => params.get(key));
  const lengthOptions: LengthOption[] = [
    { value: "", label: "All" },
    ...lengths.map((inches) => ({ value: String(inches), label: `${inches}"` })),
  ];
  const lengthLabel =
    lengthOptions.find((l) => l.value === active.length)?.label ??
    `${active.length}"`;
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
    setDraft(active);
    setSheetOpen(true);
  }

  function applySheet() {
    push(draft);
    setSheetOpen(false);
  }

  function clearSheet() {
    setDraft(emptyFilters);
  }

  const hasActiveFilters = hasFilters(active);

  return (
    <>
      <div className="mt-8 border-y border-stone-200 py-4">
        <div className="hidden flex-col gap-4 lg:flex">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <GroupLabel>Range</GroupLabel>
              <FilterSegment
                label="Range"
                options={RANGE_OPTIONS}
                value={active.collection}
                onChange={(collection) => patch({ collection })}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <GroupLabel>Texture</GroupLabel>
              <FilterSegment
                label="Texture"
                options={TEXTURE_OPTIONS}
                value={active.texture}
                onChange={(texture) => patch({ texture })}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <GroupLabel>Lace</GroupLabel>
              <FilterSegment
                label="Lace"
                options={LACE_OPTIONS}
                value={active.lace}
                onChange={(lace) => patch({ lace })}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <GroupLabel>Availability</GroupLabel>
              <FilterSegment
                label="Availability"
                options={AVAILABILITY_OPTIONS}
                value={active.availability}
                onChange={(availability) => patch({ availability })}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {lengths.length > 1 ? (
              <FilterMenu
                align="left"
                label={
                  <span>
                    <span className="text-stone-500">Length</span>{" "}
                    <span>{lengthLabel}</span>
                  </span>
                }
              >
                {(close) =>
                  lengthOptions.map((opt) => (
                    <MenuOption
                      key={opt.value || "all"}
                      active={active.length === opt.value}
                      onClick={() => {
                        patch({ length: opt.value });
                        close();
                      }}
                    >
                      {opt.label}
                    </MenuOption>
                  ))
                }
              </FilterMenu>
            ) : null}
            <FilterMenu
              align="left"
              role="group"
              label={
                <span>
                  <span className="text-stone-500">Price</span>{" "}
                  <span>{priceLabel(active)}</span>
                </span>
              }
            >
              {(close) => (
                <PriceForm
                  min={active.min}
                  max={active.max}
                  onApply={(price) => {
                    patch(price);
                    close();
                  }}
                />
              )}
            </FilterMenu>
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
      </div>

      <div className="mt-6 hidden justify-end lg:flex">
        <p className="text-xs text-stone-500">
          {pieceCount} {pieceCount === 1 ? "piece" : "pieces"}
        </p>
      </div>

      <FilterSheet
        open={sheetOpen}
        draft={draft}
        lengths={lengthOptions}
        onDraftChange={setDraft}
        onClose={() => setSheetOpen(false)}
        onApply={applySheet}
        onClear={clearSheet}
      />
    </>
  );
}