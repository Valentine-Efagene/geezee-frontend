import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = {
  primary:
    "bg-stone-900 text-white shadow-sm shadow-stone-900/10 hover:bg-stone-800 hover:shadow-md hover:shadow-stone-900/15 active:bg-stone-950 active:shadow-sm",
  secondary:
    "border border-stone-300 bg-white text-stone-800 hover:border-stone-400 hover:bg-stone-50 active:bg-stone-100",
  outline:
    "border border-stone-900 bg-transparent text-stone-900 hover:bg-stone-900 hover:text-white active:bg-stone-950",
  ghost:
    "bg-transparent text-stone-600 hover:bg-stone-100 hover:text-stone-900 active:bg-stone-200/80",
  link: "bg-transparent text-stone-600 underline decoration-stone-300 underline-offset-4 hover:text-stone-900 hover:decoration-stone-500",
  icon: "bg-transparent text-stone-500 hover:bg-stone-100 hover:text-stone-800 active:bg-stone-200/70",
} as const;

export const buttonSizes = {
  default: "px-4 py-3 text-sm",
  sm: "px-3 py-1.5 text-sm",
  xs: "px-3 py-1 text-xs",
  icon: "p-0",
  iconSm: "h-7 w-7",
  iconMd: "h-8 w-8",
} as const;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f5]";

const disabledClass =
  "disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none";

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;
/** Storefront default is `none` (sharp). Admin dense UI may use `sm`. */
export type ButtonRadius = "none" | "sm" | "pill";

const buttonRadiusClass: Record<ButtonRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  pill: "rounded-full",
};

export function buttonClassName(options?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** @deprecated Prefer `radius="pill"`. */
  pill?: boolean;
  radius?: ButtonRadius;
  className?: string;
}): string {
  const {
    variant = "primary",
    size = "default",
    fullWidth,
    pill,
    radius,
    className,
  } = options ?? {};

  const resolvedRadius: ButtonRadius = pill ? "pill" : (radius ?? "none");

  return cn(
    "inline-flex items-center justify-center font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out",
    "motion-safe:hover:enabled:-translate-y-px motion-safe:active:enabled:translate-y-0",
    focusRing,
    disabledClass,
    buttonVariants[variant],
    buttonSizes[size],
    buttonRadiusClass[resolvedRadius],
    fullWidth && "w-full",
    className,
  );
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** @deprecated Prefer `radius="pill"`. */
  pill?: boolean;
  radius?: ButtonRadius;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "default",
      fullWidth,
      pill,
      radius,
      className,
      type = "button",
      ...props
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={buttonClassName({
          variant,
          size,
          fullWidth,
          pill,
          radius,
          className,
        })}
        {...props}
      />
    );
  },
);

/** For Next.js `Link` or other elements that should look like a button. */
export function linkButtonClassName(
  options?: Parameters<typeof buttonClassName>[0],
): string {
  return buttonClassName(options);
}