import { type ComponentProps, forwardRef } from "react";
import {
  authControlClassName,
  controlClassName,
  lineControlClassName,
} from "@/components/ui/field-styles";
import { cn } from "@/lib/cn";

export type InputEdges = "soft" | "sharp" | "line";

const chromeByEdges: Record<InputEdges, string> = {
  soft: controlClassName,
  sharp: authControlClassName,
  line: lineControlClassName,
};

const padByEdges: Record<InputEdges, string> = {
  soft: "px-3 py-2",
  sharp: "px-3 py-2",
  line: "px-0 py-2.5",
};

export const Input = forwardRef<
  HTMLInputElement,
  ComponentProps<"input"> & { edges?: InputEdges }
>(function Input({ className, edges = "soft", ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        chromeByEdges[edges],
        "w-full",
        padByEdges[edges],
        className,
      )}
      {...props}
    />
  );
});