"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { PageLoader } from "@/components/ui/page-loader";
import { linkButtonClassName } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

type MeResponse = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

function displayName(me: MeResponse | null, sessionName?: string, email?: string) {
  const name = me?.name?.trim() || sessionName?.trim();
  if (name) return name;
  if (email) return email.split("@")[0] ?? "there";
  return "there";
}

export default function AccountOverviewPage() {
  const { authReady, session } = useAuth();
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    apiFetch<MeResponse>("/me")
      .then(setMe)
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : "Could not load your account",
        ),
      )
      .finally(() => setLoading(false));
  }, [authReady, session, router]);

  if (!authReady || !session) {
    return <PageLoader label="Loading account" />;
  }

  const greeting = displayName(me, session.name, session.email);

  return (
    <div className="max-w-lg">
      <h1 className="font-serif text-2xl text-stone-900 sm:text-3xl">Overview</h1>
      <p className="mt-2 text-sm text-stone-600">
        Hi {greeting} — your profile and shortcuts.
      </p>

      <section
        className="mt-8 rounded-sm border border-stone-200 bg-white p-6 shadow-sm shadow-stone-900/5"
        aria-labelledby="account-details-heading"
      >
        <h2
          id="account-details-heading"
          className="text-xs font-medium uppercase tracking-wider text-stone-500"
        >
          Profile
        </h2>
        {loading ? (
          <PageLoader className="py-10" label="Loading profile" />
        ) : (
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="text-xs text-stone-500">Name</dt>
              <dd className="mt-0.5 text-sm font-medium text-stone-900">
                {me?.name?.trim() || session.name?.trim() || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Email</dt>
              <dd className="mt-0.5 text-sm text-stone-900">{session.email}</dd>
            </div>
          </dl>
        )}
      </section>

      <Link
        href="/shop"
        className={linkButtonClassName({
          variant: "secondary",
          fullWidth: true,
          className: "mt-6",
        })}
      >
        Continue shopping
      </Link>
    </div>
  );
}