"use client";

import { useState } from "react";
import { AuthField } from "@/components/auth/auth-field";
import {
  authFormErrorClass,
  authPrimaryButtonClass,
  authSecondaryButtonClass,
} from "@/components/auth/auth-styles";
import { Input } from "@/components/ui/input";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  AuthApiError,
  finishSignIn,
  type AuthSession,
} from "@/lib/auth";

/** The second half of signing in: a code from the authenticator app, or a recovery code. */
export function SecondStepForm({
  challenge,
  onDone,
  onRestart,
}: {
  challenge: string;
  onDone: (session: AuthSession) => void;
  /** Back to the password, with a reason when it was not their choice. */
  onRestart: (reason?: string) => void;
}) {
  const [recovery, setRecovery] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) {
      setError("Enter the code");
      return;
    }
    setPending(true);
    setError("");
    try {
      onDone(await finishSignIn(challenge, code.trim()));
    } catch (err) {
      if (err instanceof AuthApiError && err.code === "CHALLENGE_EXPIRED") {
        onRestart(err.message);
        return;
      }
      setError(err instanceof Error ? err.message : "Sign in failed");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <AuthField
        id="second-step"
        label={recovery ? "Recovery code" : "Code from your app"}
        hint={
          recovery
            ? "One of the codes you saved. Each works once."
            : "Six digits from your authenticator app."
        }
      >
        <Input
          key={String(recovery)}
          id="second-step"
          edges="line"
          name="code"
          autoFocus
          autoComplete="one-time-code"
          autoCapitalize="none"
          spellCheck={false}
          inputMode={recovery ? "text" : "numeric"}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </AuthField>
      {error ? (
        <p className={authFormErrorClass} role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={authPrimaryButtonClass}>
        <SpinnerButtonContent pending={pending} label="Signing in">
          Sign in
        </SpinnerButtonContent>
      </button>
      <button
        type="button"
        className={authSecondaryButtonClass}
        onClick={() => {
          setRecovery(!recovery);
          setCode("");
          setError("");
        }}
      >
        {recovery ? "Use a code from your app" : "Use a recovery code"}
      </button>
      <button type="button" className={authSecondaryButtonClass} onClick={() => onRestart()}>
        Back
      </button>
    </form>
  );
}
