import { type ComponentProps, forwardRef } from "react";
import { controlClassName } from "@/components/ui/field-styles";

const baseClassName = `${controlClassName} w-full px-3 py-2 placeholder:text-stone-400 min-h-[120px]`;

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={className ? `${baseClassName} ${className}` : baseClassName}
        {...props}
      />
    );
  },
);