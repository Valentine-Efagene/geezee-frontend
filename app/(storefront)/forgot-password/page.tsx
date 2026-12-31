"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthField } from "@/components/auth/auth-field";
import { AuthScaffold } from "@/components/auth/auth-scaffold";
import {
  authFormErrorClass,
  authLinkClass,
  authNoticeClass,
  authPrimaryButtonClass,
} from "@/components/auth/auth-styles";
import { PasswordInput } from "@/components/auth/password-input";
import { Input } from "@/components/ui/input";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  confirmForgotPassword,
  forgotPassword,
  newPasswordError,
  SecondStepNeededError,
  signIn,
} from "@/lib/auth";
import { focusFirstError } from "@/lib/focus-first-error";
import { postSignInPath } from "@/lib/post-sign-in-path";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "confirm">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function onRequest(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const next: Record<string, string> = {};
    if (!email.trim()) next.email = "Enter your email";
    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(next);
      return;
    }

    setPending(true);
    try {
      await forgotPassword(email);
      setStep("confirm");
      setMessage("If an account exists, we sent a reset code to your email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reset code");
    } finally {
      setPending(false);
    }
  }

  async function onConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const next: Record<string, string> = {};
    if (!code.trim()) next.code = "Enter the verification code";
    if (!newPassword) next.newPassword = "Enter a new password";
    else if (newPassword.length < 12) next.newPassword = "Use at least 12 characters";
    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(next);
      return;
    }

    setPending(true);
    try {
      await confirmForgotPassword(email, code.trim(), newPassword);
      const session = await signIn(email, newPassword);
      router.push(postSignInPath(session));
    } catch (err) {
      if (err instanceof SecondStepNeededError) {
        // The new password works. The sign-in page asks for the code too.
        router.push("/login?reason=password_changed");
        return;
      }
      const badPassword = newPasswordError(err);
      if (badPassword) {
        setFieldErrors({ newPassword: badPassword });
        focusFirstError({ newPassword: badPassword });
      } else setError(err instanceof Error ? err.message : "Could not reset password");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthScaffold
      kicker="Password"
      title={step === "request" ? "Forgot password" : "Reset password"}
      subtitle={
        step === "request"
          ? "We’ll email a reset code if an account exists for this address."
          : "Choose a new password to finish."
      }
      footer={
        <Link href="/login" className={authLinkClass}>
          Back to sign in
        </Link>
      }
    >
      {step === "request" ? (
        <form onSubmit={onRequest} className="space-y-5" noValidate>
          <AuthField id="email" label="Email" error={fieldErrors.email}>
            <Input
              id="email"
              edges="line"
              type="email"
              name="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </AuthField>
          {error ? (
            <p className={authFormErrorClass} role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={pending} className={authPrimaryButtonClass}>
            <SpinnerButtonContent pending={pending} label="Sending reset code">
              Send reset code
            </SpinnerButtonContent>
          </button>
        </form>
      ) : (
        <form onSubmit={onConfirm} className="space-y-5" noValidate>
          {/* Tells password managers which account the new password is for. */}
          <input
            type="email"
            name="email"
            autoComplete="username"
            value={email}
            readOnly
            hidden
          />
          {message ? (
            <p className={authNoticeClass} role="status">
              {message}
            </p>
          ) : null}
          <AuthField id="code" label="Verification code" error={fieldErrors.code}>
            <Input
              id="code"
              edges="line"
              type="text"
              name="code"
              autoComplete="one-time-code"
              inputMode="numeric"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </AuthField>
          <AuthField
            id="newPassword"
            label="New password"
            error={fieldErrors.newPassword}
          >
            <PasswordInput
              id="newPassword"
              name="new-password"
              autoComplete="new-password"
              minLength={12}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </AuthField>
          {error ? (
            <p className={authFormErrorClass} role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={pending} className={authPrimaryButtonClass}>
            <SpinnerButtonContent pending={pending} label="Updating password">
              Update password
            </SpinnerButtonContent>
          </button>
        </form>
      )}
    </AuthScaffold>
  );
}