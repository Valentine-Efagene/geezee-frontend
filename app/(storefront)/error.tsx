"use client";

import { useEffect } from "react";
import { EmptyState } from "@/components/empty-state";

export default function StorefrontError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <EmptyState
      framed
      className="mx-auto mt-16 max-w-lg min-h-[min(40vh,320px)]"
      title="This page did not load"
      description="Something went wrong on our side. Please try again."
      action={{ label: "Try again", onClick: () => unstable_retry() }}
    />
  );
}
