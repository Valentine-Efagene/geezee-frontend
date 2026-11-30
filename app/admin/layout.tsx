"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { AdminShell } from "@/components/admin/admin-shell";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { authReady, session } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      router.replace("/login?from=/admin");
      return;
    }
    if (session.role !== "admin") {
      router.replace("/");
    }
  }, [authReady, session, router]);

  if (!authReady || !session || session.role !== "admin") {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-stone-100 px-6"
        role="status"
        aria-busy="true"
        aria-label="Checking access"
      >
        <div className="w-full max-w-xs space-y-3">
          <Skeleton className="mx-auto h-8 w-32" />
          <SkeletonText width="w-full" />
          <SkeletonText width="w-2/3" className="mx-auto" />
        </div>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}