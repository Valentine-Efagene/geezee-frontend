"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { useSearch } from "@/components/search/search-provider";
import { CloseIcon } from "@/components/icons/close-icon";
import { SearchIcon } from "@/components/icons/search-icon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductListItem } from "@/lib/catalog";
import {
  filterSearchProducts,
  loadSearchCatalog,
} from "@/lib/search-catalog";
import { cn } from "@/lib/cn";
import { useReturnFocus } from "@/lib/use-return-focus";
export function SearchOverlay() {
  const { open, setOpen } = useSearch();
  const router = useRouter();
  const returnFocus = useReturnFocus();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<ProductListItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const loading = products === null && !failed;

  useEffect(() => {
    if (!open || !loading) return;
    let cancelled = false;
    loadSearchCatalog()
      .then((items) => {
        if (!cancelled) setProducts(items);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [open, loading]);

  const results = useMemo(
    () => filterSearchProducts(products ?? [], query),
    [products, query],
  );

  function changeOpen(next: boolean) {
    // A failed load is tried again the next time search opens.
    if (!next) {
      setFailed(false);
      setQuery("");
    }
    setOpen(next);
  }

  function close() {
    changeOpen(false);
  }

  /** Opens the results as a page, which also works while the list here is still loading. */
  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    close();
    router.push(q ? `/shop?${new URLSearchParams({ q })}` : "/shop");
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-[#faf8f5]/95 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            "fixed inset-0 z-[70] flex flex-col overflow-hidden bg-[#faf8f5] outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          )}
          onOpenAutoFocus={(e) => {
            returnFocus.onOpenAutoFocus();
            e.preventDefault();
            // At once: the page behind is hidden from screen readers next, and focus must have left it by then.
            inputRef.current?.focus();
          }}
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        >
          <Dialog.Title className="sr-only">Search the collection</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search wigs and lace units by name or style
          </Dialog.Description>

          <header className="border-b border-stone-200/80 bg-[#faf8f5]">
            <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-1.5 sm:py-2">
              <div />
              <Logo height={64} className="h-14 w-auto sm:h-16" href="/" onNavigate={close} />
              <div className="flex justify-end">
                <Dialog.Close asChild>
                  <Button
                    type="button"
                    variant="icon"
                    size="iconMd"
                    aria-label="Close search"
                  >
                    <CloseIcon />
                  </Button>
                </Dialog.Close>
              </div>
            </div>
          </header>

          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col overflow-hidden px-4 pb-8 pt-6">
            <form
              role="search"
              onSubmit={onSubmit}
              className="mx-auto w-full max-w-2xl"
            >
            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
                Search the collection
              </span>
              <p className="relative mt-3 border-b border-stone-300 focus-within:border-stone-900">
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What are you looking for?"
                  enterKeyHint="search"
                  autoComplete="off"
                  className="w-full border-0 bg-transparent py-3 pr-10 font-serif text-2xl text-stone-900 placeholder:text-stone-500 focus:outline-none focus:ring-0 sm:text-3xl"
                />
                <SearchIcon className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-stone-500" />
              </p>
            </label>
            </form>

            <div className="mt-8 min-h-0 flex-1 overflow-y-auto">
              {loading ? (
                <div
                  className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4"
                  role="status"
                  aria-busy="true"
                  aria-label="Loading search"
                >
                  {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className="space-y-3">
                      <Skeleton className="aspect-square w-full" />
                      <Skeleton className="h-3.5 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : failed ? (
                <div role="alert">
                  <EmptyState
                    compact
                    framed
                    title="Search did not load"
                    description="We could not reach the catalogue. Please try again."
                    action={{
                      label: "Try again",
                      onClick: () => setFailed(false),
                    }}
                  />
                </div>
              ) : results.length === 0 ? (
                <EmptyState
                  compact
                  framed
                  title="No pieces match"
                  description="Try another spelling or browse the full collection."
                  action={{
                    label: "Browse the shop",
                    onClick: () => {
                      close();
                      router.push("/shop");
                    },
                  }}
                />
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                  {results.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      showQuickAdd={false}
                      onNavigate={close}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}