"use client";

import { useShoppingRegion } from "@/components/shopping-region-provider";

type Props = {
  kobo: number;
  from?: boolean;
  className?: string;
};

export function DisplayPrice({ kobo, from, className }: Props) {
  const { formatKobo, formatKoboFrom } = useShoppingRegion();
  return (
    <span className={className}>
      {from ? formatKoboFrom(kobo) : formatKobo(kobo)}
    </span>
  );
}