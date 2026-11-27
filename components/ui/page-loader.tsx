import { cn } from "@/lib/cn";
import { Spinner, type SpinnerSize } from "@/components/ui/spinner";

export function PageLoader({
  className,
  size = "md",
  label = "Loading",
}: {
  className?: string;
  size?: SpinnerSize;
  label?: string;
}) {
  return (
    <div
      className={cn("flex items-center justify-center px-4 py-16", className)}
    >
      <Spinner size={size} label={label} />
    </div>
  );
}