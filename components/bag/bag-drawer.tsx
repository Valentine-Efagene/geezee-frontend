"use client";

import { BagPanel } from "@/components/bag/bag-panel";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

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

export function BagDrawer() {
  const { bagOpen, setBagOpen, count } = useCart();

  return (
    <Sheet open={bagOpen} onOpenChange={setBagOpen}>
      <SheetContent
        side="right"
        className="w-full p-0 sm:max-w-[32rem] md:max-w-[36rem]"
      >
        <SheetHeader className="flex-row items-center justify-between border-b border-stone-200 px-5 py-5 sm:px-6">
          <SheetTitle className="text-left sm:text-[1.65rem]">
            Your bag
            <span className="ml-2 font-sans text-lg font-medium tabular-nums text-stone-500 sm:text-base">
              · {count}
            </span>
          </SheetTitle>
          <SheetDescription className="sr-only">
            Items in your bag and checkout
          </SheetDescription>
          <SheetClose asChild>
            <Button
              type="button"
              variant="icon"
              size="iconMd"
              aria-label="Close bag"
            >
              <CloseIcon />
            </Button>
          </SheetClose>
        </SheetHeader>
        <BagPanel variant="drawer" onClose={() => setBagOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}