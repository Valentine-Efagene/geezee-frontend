"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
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
    return <PageLoader className="py-12" label="Checking access" />;
  }

  return (
    <div className="mx-auto min-h-[60vh] max-w-5xl px-4 py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-3 text-sm text-stone-600">
        <Link href="/admin" className="font-medium text-stone-900">
          Admin
        </Link>
        <span aria-hidden>·</span>
        <Link href="/admin/catalog" className="hover:text-stone-900">
          Catalog
        </Link>
        <span aria-hidden>·</span>
        <Link href="/admin/email-templates" className="hover:text-stone-900">
          Emails
        </Link>
        <span aria-hidden>·</span>
        <Link href="/admin/finance" className="hover:text-stone-900">
          Finance
        </Link>
        <span aria-hidden>·</span>
        <Link href="/admin/document-templates" className="hover:text-stone-900">
          Documents
        </Link>
        <span className="ml-auto">{session.email}</span>
      </nav>
      {children}
    </div>
  );
}