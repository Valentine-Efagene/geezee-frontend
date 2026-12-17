import { type ComponentProps, forwardRef } from "react";
import { controlClassName } from "@/components/ui/field-styles";
import { cn } from "@/lib/cn";

const baseClassName = `${controlClassName} w-full px-3 py-2 placeholder:text-stone-400`;

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(
          baseClassName,
          // Two min-h classes would compete, so the default applies only when none is given.
          !className?.includes("min-h-") && "min-h-[120px]",
          className,
        )}
        {...props}
      />
    );
  },
);