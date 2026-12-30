import type { LucideIcon, LucideProps } from "lucide-react";
import { cn } from "@/lib/cn";

type IconProps = LucideProps & {
  icon: LucideIcon;
};

/** Shared Lucide icon: 1.5 stroke, decorative by default. */
export function Icon({
  icon: Glyph,
  className,
  strokeWidth = 1.5,
  ...props
}: IconProps) {
  return (
    <Glyph
      aria-hidden
      strokeWidth={strokeWidth}
      className={cn("shrink-0", className)}
      {...props}
    />
  );
}
