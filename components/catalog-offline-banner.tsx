import { isPublicApiConfigured } from "@/lib/env";

type Props = {
  live: boolean;
};

export function CatalogOfflineBanner({ live }: Props) {
  if (live) return null;

  return (
    <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-950">
      {process.env.NODE_ENV !== "production" && !isPublicApiConfigured()
        ? "Sample products. Set NEXT_PUBLIC_API_URL to see the real ones."
        : "Our products did not load. Please refresh in a moment."}
    </div>
  );
}
