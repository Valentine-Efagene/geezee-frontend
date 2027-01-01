import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFormSkeleton } from "@/components/ui/skeleton-layouts";
import { ConnectClaude } from "./connect-claude";

export const metadata: Metadata = {
  title: "Connect Claude",
  robots: { index: false, follow: false },
};

export default function ConnectClaudePage() {
  return (
    <main id="main-content" className="flex min-h-screen bg-stone-50">
      <Suspense fallback={<AuthFormSkeleton label="Loading the request" />}>
        <ConnectClaude />
      </Suspense>
    </main>
  );
}
