import Link from "next/link";
import { type ComponentProps, forwardRef } from "react";
import { cn } from "@/lib/cn";

/** Sharp editorial panels — no border radius. */
export const cardClassName = "rounded-none border border-stone-200 bg-white";

export const cardMutedClassName =
  "rounded-none border border-stone-200 bg-stone-50";

export function cardInteractiveClassName(className?: string) {
  return cn(
    cardClassName,
    "transition-colors hover:border-stone-300 hover:bg-stone-50",
    className,
  );
}

export const Card = forwardRef<HTMLDivElement, ComponentProps<"div">>(
  function Card({ className, ...props }, ref) {
    return (
      <div ref={ref} className={cn(cardClassName, className)} {...props} />
    );
  },
);

type CardLinkProps = ComponentProps<typeof Link>;

export function CardLink({ className, ...props }: CardLinkProps) {
  return (
    <Link
      className={cn(cardInteractiveClassName(), "block", className)}
      {...props}
    />
  );
}