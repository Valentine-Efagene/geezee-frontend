import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Light placeholder block for loading layouts; pulse disabled when user prefers reduced motion. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn(
        "rounded-none bg-[#ececec] motion-reduce:bg-[#e8e8e8]",
        "animate-pulse motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}

export function SkeletonText({
  className,
  width = "w-full",
}: {
  className?: string;
  width?: string;
}) {
  return <Skeleton className={cn("h-3.5", width, className)} />;
}