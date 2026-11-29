"use client";

import { BagPanel } from "@/components/bag/bag-panel";

export default function CartPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl text-stone-900">Your bag</h1>
      <BagPanel variant="page" />
    </div>
  );
}