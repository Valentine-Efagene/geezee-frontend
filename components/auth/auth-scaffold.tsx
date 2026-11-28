import type { ReactNode } from "react";
import { Logo } from "@/components/logo";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthScaffold({ title, subtitle, children, footer }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col justify-center px-4 py-16 sm:py-20">
      <div className="mb-8 flex justify-center sm:mb-10">
        <Logo height={44} className="h-11 w-auto" href={null} />
      </div>
      <h1 className="font-serif text-3xl tracking-tight text-stone-900 sm:text-4xl">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-2 text-sm text-stone-600">{subtitle}</p>
      ) : null}
      <div className="mt-8">{children}</div>
      {footer ? <div className="mt-8 text-sm text-stone-600">{footer}</div> : null}
    </div>
  );
}