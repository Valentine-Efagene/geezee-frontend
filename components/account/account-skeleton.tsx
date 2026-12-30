import { Skeleton, SkeletonText } from "@/components/ui/skeleton";

export function AccountCardsSkeleton({
  label,
  cards = 2,
}: {
  label: string;
  cards?: number;
}) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <SkeletonText width="w-64" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className="space-y-3 border border-stone-200 bg-white p-4">
            <Skeleton className="h-4 w-32" />
            <SkeletonText width="w-40" />
            <SkeletonText width="w-full" />
            <SkeletonText width="w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AccountFormSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="max-w-md space-y-4">
      <Skeleton className="h-8 w-40" />
      <SkeletonText width="w-56" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-32" />
    </div>
  );
}
