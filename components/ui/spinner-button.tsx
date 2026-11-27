import { cn } from "@/lib/cn";
import { Spinner, type SpinnerTone } from "@/components/ui/spinner";

export function SpinnerButtonContent({
  pending,
  tone = "inverted",
  label = "Please wait",
  className,
  children,
}: {
  pending: boolean;
  tone?: SpinnerTone;
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("inline-flex items-center justify-center gap-2", className)}>
      {pending ? <Spinner size="sm" tone={tone} label={label} /> : null}
      {children}
    </span>
  );
}