export const authLinkClass =
  "text-stone-600 underline decoration-stone-300 underline-offset-4 transition-colors hover:text-stone-900 hover:decoration-stone-500";

export const authLabelClass =
  "text-[11px] font-medium uppercase tracking-[0.16em] text-stone-500";

export const authFieldErrorClass = "mt-1.5 text-xs text-stone-500";

export const authFormErrorClass = "text-sm text-stone-600";

export const authNoticeClass =
  "border-l-2 border-stone-300 py-1 pl-3 text-sm leading-relaxed text-stone-700";

import { buttonClassName } from "@/components/ui/button";

export const authPrimaryButtonClass = buttonClassName({
  variant: "primary",
  fullWidth: true,
});

export const authSecondaryButtonClass = buttonClassName({
  variant: "link",
  size: "default",
  fullWidth: true,
  className:
    "disabled:text-stone-400 disabled:no-underline disabled:hover:text-stone-400",
});