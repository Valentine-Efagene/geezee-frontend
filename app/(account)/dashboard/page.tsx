"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { PageLoader } from "@/components/ui/page-loader";
import { linkButtonClassName } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/cn";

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
  const { session } = useAuth();
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, [session, router]);

  if (!session) return null;

  const isAdmin = me?.role === "admin" || session.isAdmin;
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
            {isAdmin ? (
              <div>
                <dt className="text-xs text-stone-500">Access</dt>
                <dd className="mt-1">
                  <span
                    className={cn(
                      "inline-flex rounded-sm bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-800",
                    )}
                  >
                    Shop admin
                  </span>
                </dd>
              </div>
            ) : null}
          </dl>
        )}
      </section>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link
          href="/shop"
          className={linkButtonClassName({
            variant: "secondary",
            fullWidth: true,
            className: "sm:flex-1",
          })}
        >
          Continue shopping
        </Link>
        {isAdmin ? (
          <Link
            href="/admin"
            className={linkButtonClassName({
              variant: "primary",
              fullWidth: true,
              className: "sm:flex-1",
            })}
          >
            Admin
          </Link>
        ) : null}
      </div>
    </div>
  );
}