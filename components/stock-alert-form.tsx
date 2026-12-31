"use client";

import { useId, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { joinProductWaitlist } from "@/lib/waitlist";

/** Asks for one email when a sold-out option returns. */
export function StockAlertForm({
  slug,
  variantId,
  option,
}: {
  slug: string;
  variantId: string;
  option: string;
}) {
  const id = useId();
  const { session } = useAuth();
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    setBusy(true);
    setError("");
    try {
      await joinProductWaitlist(slug, { email, variantId });
      setSentTo(email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
    setBusy(false);
  }

  if (sentTo) {
    return (
      <p
        role="status"
        className="border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700"
      >
        We will email <span className="break-all">{sentTo}</span> when {option} is
        back.
      </p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-3 border border-stone-200 bg-stone-50 p-4"
    >
      <p className="text-sm font-medium text-stone-900">
        {option} is out of stock
      </p>
      <div>
        <label htmlFor={`${id}-email`} className="text-sm text-stone-600">
          Email me when it is back
        </label>
        <Input
          // The account is only known once the page has started.
          key={session?.email ?? ""}
          id={`${id}-email`}
          name="email"
          type="email"
          className="mt-1"
          autoComplete="email"
          maxLength={200}
          required
          defaultValue={session?.email ?? ""}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={Boolean(error)}
        />
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={busy}>
        <SpinnerButtonContent pending={busy} label="Saving">
          Email me
        </SpinnerButtonContent>
      </Button>
    </form>
  );
}
