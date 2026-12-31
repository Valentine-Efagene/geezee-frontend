"use client";

import { useShoppingRegion } from "@/components/shopping-region-provider";

type Props = {
  kobo: number;
  from?: boolean;
  /** The usual price, struck through beside it. */
  was?: number | null;
  className?: string;
};

export function DisplayPrice({ kobo, from, was, className }: Props) {
  const { formatKobo, formatKoboFrom } = useShoppingRegion();
  return (
    <span className={className}>
      {from ? formatKoboFrom(kobo) : formatKobo(kobo)}
      {was ? (
        <>
          {" "}
          <span className="sr-only">Usually</span>{" "}
          <s className="font-normal text-stone-500">{formatKobo(was)}</s>
        </>
      ) : null}
    </span>
  );
}