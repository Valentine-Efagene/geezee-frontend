"use client";

import { useCallback, useEffect, useState } from "react";
import { AuthField } from "@/components/auth/auth-field";
import { AuthScaffold } from "@/components/auth/auth-scaffold";
import { authPrimaryButtonClass } from "@/components/auth/auth-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { ApiHttpError } from "@/lib/api";
import {
  confirmRiderHandoff,
  fetchRiderHandoff,
  type RiderHandoff,
} from "@/lib/delivery";
import { focusFirstError } from "@/lib/focus-first-error";

const KICKER = "Geezee delivery";

type View =
  | { state: "loading" | "inactive" | "failed" | "delivered" }
  | { state: "ready"; handoff: RiderHandoff };

/** Used once, delivered another way, replaced by a newer link, or never real. */
const isInactive = (error: unknown) =>
  error instanceof ApiHttpError && (error.status === 404 || error.status === 410);

export function RiderHandoffForm({ token }: { token: string }) {
  const [view, setView] = useState<View>({ state: "loading" });
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const load = useCallback(
    () =>
      fetchRiderHandoff(token).then(
        (handoff) => setView({ state: "ready", handoff }),
        (err: unknown) =>
          setView({ state: isInactive(err) ? "inactive" : "failed" }),
      ),
    [token],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pending) return;
    const showError = (message: string) => {
      setError(message);
      focusFirstError({ code: message });
    };
    if (!/^\d{4}$/.test(code)) {
      showError("Enter the 4-digit code");
      return;
    }
    setPending(true);
    setError("");
    try {
      await confirmRiderHandoff(token, code);
      setView({ state: "delivered" });
    } catch (err) {
      if (isInactive(err)) setView({ state: "inactive" });
      else
        showError(
          err instanceof Error ? err.message : "Could not confirm. Try again.",
        );
    } finally {
      setPending(false);
    }
  }

  if (view.state === "loading") {
    return (
      <AuthScaffold kicker={KICKER} title="Confirm delivery">
        <div
          className="space-y-5"
          role="status"
          aria-busy="true"
          aria-label="Loading delivery"
        >
          <SkeletonText width="w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </AuthScaffold>
    );
  }

  if (view.state === "delivered") {
    return (
      <AuthScaffold kicker={KICKER} title="Delivery confirmed">
        <p className="text-sm text-stone-700" role="status">
          Thank you. You can close this page.
        </p>
      </AuthScaffold>
    );
  }

  if (view.state === "inactive") {
    return (
      <AuthScaffold kicker={KICKER} title="Link not active">
        <p className="text-sm text-stone-700">
          This delivery is already confirmed, or the shop sent a newer link.
        </p>
      </AuthScaffold>
    );
  }

  if (view.state !== "ready") {
    return (
      <AuthScaffold kicker={KICKER} title="Confirm delivery">
        <p className="text-sm text-red-700" role="alert">
          Could not load this delivery.
        </p>
        <Button
          type="button"
          variant="secondary"
          className="mt-6"
          onClick={() => {
            setView({ state: "loading" });
            void load();
          }}
        >
          Try again
        </Button>
      </AuthScaffold>
    );
  }

  const { orderNumber, areaLabel } = view.handoff;
  return (
    <AuthScaffold
      kicker={KICKER}
      title="Confirm delivery"
      subtitle={[`Order #${orderNumber}`, areaLabel].filter(Boolean).join(" · ")}
    >
      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        <AuthField id="code" label="Customer's delivery code" error={error}>
          <Input
            id="code"
            edges="line"
            name="code"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
        </AuthField>
        <button type="submit" disabled={pending} className={authPrimaryButtonClass}>
          <SpinnerButtonContent pending={pending} label="Confirming">
            Confirm delivery
          </SpinnerButtonContent>
        </button>
      </form>
    </AuthScaffold>
  );
}
