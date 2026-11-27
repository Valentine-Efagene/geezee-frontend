import { type ComponentProps, forwardRef } from "react";
import { controlClassName } from "@/components/ui/field-styles";

const baseClassName = `${controlClassName} w-full px-3 py-2 placeholder:text-stone-400`;

export const Input = forwardRef<HTMLInputElement, ComponentProps<"input">>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={className ? `${baseClassName} ${className}` : baseClassName}
        {...props}
      />
    );
  },
);