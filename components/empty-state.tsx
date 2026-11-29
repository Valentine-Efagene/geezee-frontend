import Link from "next/link";
import { Button, linkButtonClassName } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type Action =
  | { label: string; href: string; onClick?: never }
  | { label: string; onClick: () => void; href?: never };

type Props = {
  title: string;
  description?: string;
  action?: Action;
  className?: string;
  /** Tighter vertical padding inside drawers */
  compact?: boolean;
};

export function EmptyState({
  title,
  description,
  action,
  className,
  compact,
}: Props) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "px-4 py-10" : "px-4 py-16",
        className,
      )}
    >
      <p className="font-serif text-2xl text-stone-900">{title}</p>
      {description ? (
        <p className="mt-2 max-w-sm text-sm text-stone-600">{description}</p>
      ) : null}
      {action ? (
        action.href ? (
          <Link
            href={action.href}
            className={linkButtonClassName({
              variant: "primary",
              className: "mt-8",
            })}
          >
            {action.label}
          </Link>
        ) : (
          <Button type="button" className="mt-8" onClick={action.onClick}>
            {action.label}
          </Button>
        )
      ) : null}
    </div>
  );
}