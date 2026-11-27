import { cn } from "@/lib/cn";

const sizeClass = {
  sm: "size-4 border-2",
  md: "size-8 border-2",
  lg: "size-10 border-[3px]",
} as const;

const toneClass = {
  default: "border-stone-200 border-t-stone-700",
  inverted: "border-white/25 border-t-white",
} as const;

export type SpinnerSize = keyof typeof sizeClass;
export type SpinnerTone = keyof typeof toneClass;

export function Spinner({
  size = "md",
  tone = "default",
  label = "Loading",
  className,
}: {
  size?: SpinnerSize;
  tone?: SpinnerTone;
  /** Screen-reader only; visible UI is the spinner. */
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
    >
      <span
        className={cn(
          "rounded-full motion-safe:animate-spin motion-reduce:animate-none",
          sizeClass[size],
          toneClass[tone],
        )}
        aria-hidden
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}