"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { AdminSettingsFormSkeleton } from "@/components/ui/skeleton-layouts";
import { getAdminContent } from "@/lib/admin-content";
import type { ShopContent } from "@/lib/shop-pages";

/** Shows a form only once what it edits has loaded, so a save never sends blanks. */
export function ContentLoader({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: (content: ShopContent) => ReactNode;
}) {
  const { authReady, session } = useAuth();
  const token = session?.accessToken;
  const [content, setContent] = useState<ShopContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      getAdminContent().then(setContent, (err) =>
        setError(err instanceof Error ? err.message : "Could not load this page"),
      ),
    [],
  );

  useEffect(() => {
    if (authReady && token) void load();
  }, [authReady, token, load]);

  if (!content && !error) return <AdminSettingsFormSkeleton />;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <Link href="/admin/content" className="text-sm text-stone-500 hover:text-stone-800">
          Shop content
        </Link>
        <h1 className="mt-2 font-serif text-2xl text-stone-900">{title}</h1>
        {intro ? <p className="mt-2 text-sm text-stone-600">{intro}</p> : null}
      </header>
      {content ? (
        children(content)
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setError(null);
              void load();
            }}
          >
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
