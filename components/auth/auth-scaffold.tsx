import type { ReactNode } from "react";

type Props = {
  /** Left out while it is not known yet. */
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Uppercase eyebrow above the title. */
  kicker?: string;
};

export function AuthScaffold({
  title,
  subtitle,
  children,
  footer,
  kicker = "Sign in or join",
}: Props) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-12 lg:py-14">
      {kicker ? (
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-stone-500">
          {kicker}
        </p>
      ) : null}
      {title ? (
        <h1
          className={`font-serif text-3xl tracking-tight text-stone-900 sm:text-[2.125rem] ${kicker ? "mt-3" : ""}`}
        >
          {title}
        </h1>
      ) : null}
      {subtitle ? (
        <p className="mt-2 text-sm leading-relaxed text-stone-600">{subtitle}</p>
      ) : null}
      <div className={subtitle ? "mt-10" : "mt-8"}>{children}</div>
      {footer ? <div className="mt-8 text-sm text-stone-600">{footer}</div> : null}
    </div>
  );
}