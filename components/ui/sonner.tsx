"use client";

import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/** Sonner's own red and orange are too pale to read on their backgrounds. */
const READABLE = {
  "--error-text": "#b91c1c",
  "--warning-text": "#92400e",
} as CSSProperties;

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="top-center"
      closeButton
      richColors
      style={READABLE}
      toastOptions={{
        classNames: {
          toast:
            "group toast font-sans group-[.toaster]:bg-white group-[.toaster]:text-stone-900 group-[.toaster]:border-stone-200 group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-stone-600",
        },
      }}
      {...props}
    />
  );
}