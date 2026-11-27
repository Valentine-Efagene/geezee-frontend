import { type ComponentProps, forwardRef } from "react";
import { controlClassName } from "@/components/ui/field-styles";

const chevron =
  "bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20fill%3D%22none%22%20viewBox%3D%220%200%2012%2012%22%3E%3Cpath%20stroke%3D%22%23a8a29e%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.25%22%20d%3D%22m3%204.5%203%203%203-3%22%2F%3E%3C%2Fsvg%3E')] bg-size-[12px] bg-position-[right_0.625rem_center] bg-no-repeat";

const baseClassName = `${controlClassName} ${chevron} appearance-none py-2 pl-3 pr-9`;

export const Select = forwardRef<HTMLSelectElement, ComponentProps<"select">>(
  function Select({ className, ...props }, ref) {
    return (
      <select
        ref={ref}
        className={className ? `${baseClassName} ${className}` : baseClassName}
        {...props}
      />
    );
  },
);