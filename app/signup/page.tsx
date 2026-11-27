"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AuthField } from "@/components/auth/auth-field";
import { AuthScaffold } from "@/components/auth/auth-scaffold";
import {
  authFormErrorClass,
  authLinkClass,
  authNoticeClass,
  authPrimaryButtonClass,
  authSecondaryButtonClass,
} from "@/components/auth/auth-styles";
import { PasswordInput } from "@/components/auth/password-input";
import { Input } from "@/components/ui/input";
import { PageLoader } from "@/components/ui/page-loader";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  confirmSignUp,
  resendConfirmationCode,
  signIn,
  signUp,
} from "@/lib/auth";

const RESEND_COOLDOWN_MS = 60_000;

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<"register" | "confirm">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) setEmail(emailParam);
    if (searchParams.get("confirm") === "1") setStep("confirm");
  }, [searchParams]);

  const resendSecondsLeft = Math.max(
    0,
    Math.ceil((resendAvailableAt - Date.now()) / 1000),
  );

  async function onRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const next: Record<string, string> = {};
    if (!givenName.trim()) next.givenName = "Enter your first name";
    if (!familyName.trim()) next.familyName = "Enter your last name";
    if (!email.trim()) next.email = "Enter your email";
    if (!password) next.password = "Choose a password";
    else if (password.length < 12) next.password = "Use at least 12 characters";
    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    try {
      const result = await signUp({ email, password, givenName, familyName });
      if (result.needsConfirmation) {
        setStep("confirm");
        setResendAvailableAt(Date.now() + RESEND_COOLDOWN_MS);
        setMessage("Check your email for a confirmation code");
      } else {
        await signIn(email, password);
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setPending(false);
    }
  }

  async function onConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const next: Record<string, string> = {};
    if (!code.trim()) next.code = "Enter the code from your email";
    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    try {
      await confirmSignUp(email, code);
      await signIn(email, password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Confirmation failed");
    } finally {
      setPending(false);
    }
  }

  async function onResend() {
    setError(null);
    try {
      await resendConfirmationCode(email);
      setResendAvailableAt(Date.now() + RESEND_COOLDOWN_MS);
      setMessage("A new confirmation code was sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend code");
    }
  }

  return (
    <AuthScaffold
      title={step === "register" ? "Create account" : "Confirm email"}
      subtitle={
        step === "register"
          ? "Join Geezee to track orders and save your details."
          : "Enter the code we sent to your inbox."
      }
      footer={
        <Link href="/login" className={authLinkClass}>
          Back to sign in
        </Link>
      }
    >
      {step === "register" ? (
        <form onSubmit={onRegister} className="space-y-5" noValidate>
          <div className="grid grid-cols-2 gap-4">
            <AuthField id="givenName" label="First name" error={fieldErrors.givenName}>
              <Input
                id="givenName"
                autoComplete="given-name"
                value={givenName}
                onChange={(e) => setGivenName(e.target.value)}
              />
            </AuthField>
            <AuthField id="familyName" label="Last name" error={fieldErrors.familyName}>
              <Input
                id="familyName"
                autoComplete="family-name"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
              />
            </AuthField>
          </div>
          <AuthField id="email" label="Email" error={fieldErrors.email}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </AuthField>
          <AuthField id="password" label="Password" error={fieldErrors.password}>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </AuthField>
          {error ? (
            <p className={authFormErrorClass} role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={pending} className={authPrimaryButtonClass}>
            <SpinnerButtonContent pending={pending} label="Creating account">
              Create account
            </SpinnerButtonContent>
          </button>
        </form>
      ) : (
        <form onSubmit={onConfirm} className="space-y-5" noValidate>
          {message ? (
            <p className={authNoticeClass} role="status">
              {message}
            </p>
          ) : null}
          <AuthField id="code" label="Confirmation code" error={fieldErrors.code}>
            <Input
              id="code"
              autoComplete="one-time-code"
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
            <SpinnerButtonContent pending={pending} label="Confirming">
              Confirm and continue
            </SpinnerButtonContent>
          </button>
          <button
            type="button"
            disabled={resendSecondsLeft > 0}
            onClick={onResend}
            className={authSecondaryButtonClass}
          >
            {resendSecondsLeft > 0
              ? `Resend code in ${resendSecondsLeft}s`
              : "Resend confirmation code"}
          </button>
        </form>
      )}
    </AuthScaffold>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <SignupForm />
    </Suspense>
  );
}