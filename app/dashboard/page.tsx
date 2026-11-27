"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { PageLoader } from "@/components/ui/page-loader";
import { apiFetch } from "@/lib/api";

type MeResponse = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

export default function DashboardPage() {
  const { session, signOut } = useAuth();
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      router.replace("/login");
      return;
    }
    apiFetch<MeResponse>("/me")
      .then(setMe)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load profile"),
      );
  }, [session, router]);

  if (!session) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <button
          type="button"
          onClick={() => {
            signOut();
            router.push("/login");
          }}
          className="text-sm text-zinc-600 hover:underline"
        >
          Sign out
        </button>
      </div>
      <p className="mt-2 text-sm text-zinc-600">Signed in as {session.email}</p>
      {error ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : me ? (
        <pre className="mt-6 overflow-auto rounded-md bg-zinc-100 p-4 text-xs">
          {JSON.stringify(me, null, 2)}
        </pre>
      ) : (
        <PageLoader className="mt-6 py-8" label="Loading profile" />
      )}
      <p className="mt-6 text-sm">
        <Link href="/settings/password" className="text-blue-600 hover:underline">
          Change password
        </Link>
      </p>
    </div>
  );
}
