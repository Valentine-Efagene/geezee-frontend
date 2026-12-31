"use client";

import { useId, useState, type ReactNode } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import type { Proof } from "@/lib/account-security";

/** Asks for the password again before anything serious, and for a code when two-step sign-in is on. */
export function ProofForm({
  askForCode,
  submitLabel,
  destructive = false,
  onSubmit,
  onCancel,
  children,
}: {
  askForCode: boolean;
  submitLabel: string;
  destructive?: boolean;
  /** Throw to show the message here. */
  onSubmit: (proof: Proof, form: FormData) => Promise<void>;
  onCancel: () => void;
  /** Other fields to fill in first. */
  children?: ReactNode;
}) {
  const id = useId();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    try {
      await onSubmit(
        {
          password: String(form.get("password")),
          code: askForCode ? String(form.get("code")).trim() : undefined,
        },
        form,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not work. Try again.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="mt-4 max-w-md space-y-4">
      {children}
      <div>
        <label htmlFor={`${id}-password`} className="text-sm font-medium">
          Your password
        </label>
        <PasswordInput
          id={`${id}-password`}
          name="password"
          edges="soft"
          autoComplete="current-password"
          required
          className="mt-1"
        />
      </div>
      {askForCode ? (
        <div>
          <label htmlFor={`${id}-code`} className="text-sm font-medium">
            Code from your app, or a recovery code
          </label>
          <Input
            id={`${id}-code`}
            name="code"
            className="mt-1"
            autoComplete="one-time-code"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={32}
            required
          />
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          disabled={pending}
          className={destructive ? "bg-red-700 hover:bg-red-800 active:bg-red-900" : undefined}
        >
          <SpinnerButtonContent pending={pending} label={submitLabel}>
            {submitLabel}
          </SpinnerButtonContent>
        </Button>
        <Button variant="ghost" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
