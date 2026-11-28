"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { AdminShell } from "@/components/admin/admin-shell";
import { PageLoader } from "@/components/ui/page-loader";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!session) {
      router.replace("/login?from=/admin");
      return;
    }
    if (session.role !== "admin") {
      router.replace("/");
    }
  }, [session, router]);

  if (!session || session.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100">
        <PageLoader label="Checking access" />
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}