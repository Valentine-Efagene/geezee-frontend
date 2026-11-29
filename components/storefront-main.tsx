"use client";

import { usePathname } from "next/navigation";
import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { isAuthPath } from "@/lib/auth-routes";

/** Offset main content below fixed chrome (not on homepage hero). */
export function StorefrontMain({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const onHomeHero = pathname === "/";
  const auth = isAuthPath(pathname);

  return (
    <main
      className={cn(
        "flex-1",
        auth && "flex min-h-[calc(100dvh-3.5rem)] flex-col sm:min-h-[calc(100dvh-3.75rem)]",
        !auth && !onHomeHero && "pt-[7.6rem] sm:pt-[8.35rem]",
      )}
    >
      {children}
    </main>
  );
}