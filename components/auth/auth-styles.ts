import { buttonClassName } from "@/components/ui/button";
import { plainLinkClass } from "@/lib/plain-link";

export const authLinkClass = `${plainLinkClass} text-stone-600 hover:text-stone-900`;

export const authLabelClass =
  "text-[11px] font-medium uppercase tracking-[0.16em] text-stone-500";

export const authFieldErrorClass = "mt-1.5 text-xs text-stone-500";

export const authFormErrorClass = "text-sm text-stone-600";

export const authNoticeClass =
  "border-l-2 border-stone-300 py-1 pl-3 text-sm leading-relaxed text-stone-700";

export const authPrimaryButtonClass = buttonClassName({
  variant: "primary",
  fullWidth: true,
});

export const authSecondaryButtonClass = buttonClassName({
  variant: "link",
  size: "default",
  fullWidth: true,
  className:
    "disabled:pointer-events-none disabled:text-stone-400 disabled:hover:text-stone-400",
});