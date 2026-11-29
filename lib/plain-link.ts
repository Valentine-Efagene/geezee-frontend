import { cn } from "@/lib/cn";

/** Text links with underline that grows in on hover (see globals.css `.plain-link`). */
export const plainLinkClass = "plain-link";

export const plainLinkTones = {
  default: "text-stone-800 hover:text-stone-900",
  muted: "text-stone-600 hover:text-stone-900",
  subtle: "text-stone-500 hover:text-stone-800",
  emphasis: "text-stone-900 hover:text-stone-950",
  /** Footer and dark bands (`plain-link-on-dark` in globals). */
  onDark: "plain-link-on-dark",
  /** White text on dark hero / CTA bands. */
  inverse: "text-white hover:text-white",
  /** Auth split layout: light on image, stone on form column (lg+). */
  chrome:
    "text-white/90 hover:text-white lg:text-stone-600 lg:hover:text-stone-900",
  danger: "text-red-700 hover:text-red-900",
} as const;

export type PlainLinkTone = keyof typeof plainLinkTones;

export const plainLinkSizes = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-sm font-medium",
  /** Product card “Choose”, auth chrome, etc. */
  label:
    "text-[11px] font-medium uppercase tracking-[0.16em]",
  chromeLabel:
    "text-[11px] font-medium uppercase tracking-[0.18em]",
} as const;

export type PlainLinkSize = keyof typeof plainLinkSizes;

export function plainLinkClassName(options?: {
  tone?: PlainLinkTone;
  size?: PlainLinkSize;
  className?: string;
}): string {
  const { tone = "default", size, className } = options ?? {};
  return cn(
    plainLinkClass,
    plainLinkTones[tone],
    size ? plainLinkSizes[size] : null,
    className,
  );
}

/** @deprecated Use `plainLinkClassName({ tone: "onDark" })`. */
export const plainLinkOnDarkClass = plainLinkClassName({ tone: "onDark" });