"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AuthField } from "@/components/auth/auth-field";
import { AuthScaffold } from "@/components/auth/auth-scaffold";
import {
  authLinkClass,
  authNoticeClass,
  authPrimaryButtonClass,
  authSecondaryButtonClass,
} from "@/components/auth/auth-styles";
import { GoogleButton } from "@/components/auth/google-button";
import { PasswordInput } from "@/components/auth/password-input";
import { PhoneField } from "@/components/phone-field";
import { Input } from "@/components/ui/input";
import { AuthFormSkeleton } from "@/components/ui/skeleton-layouts";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  confirmSignUp,
  newPasswordError,
  resendConfirmationCode,
  SecondStepNeededError,
  signIn,
  signInWithGoogle,
  signUp,
} from "@/lib/auth";
import { focusFirstError } from "@/lib/focus-first-error";
import { ngPhoneError, normalizeNgPhone } from "@/lib/phone";
import { postSignInPath } from "@/lib/post-sign-in-path";
import { toast } from "sonner";

const RESEND_COOLDOWN_MS = 60_000;

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") ?? "";
  const [step, setStep] = useState<"register" | "confirm">(
    emailParam && searchParams.get("confirm") === "1" ? "confirm" : "register",
  );
  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState("");
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(0);

  useEffect(() => {
    if (!resendAvailableAt) return;
    const timer = window.setInterval(() => {
      const left = Math.ceil((resendAvailableAt - Date.now()) / 1000);
      setResendSecondsLeft(Math.max(0, left));
      if (left <= 0) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [resendAvailableAt]);

  function startResendCooldown() {
    setResendAvailableAt(Date.now() + RESEND_COOLDOWN_MS);
    setResendSecondsLeft(RESEND_COOLDOWN_MS / 1000);
  }

  async function onRegister(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!givenName.trim()) next.givenName = "Enter your first name";
    if (!familyName.trim()) next.familyName = "Enter your last name";
    if (!email.trim()) next.email = "Enter your email";
    const phoneError = ngPhoneError(phone);
    if (phoneError) next.phone = phoneError;
    if (!password) next.password = "Choose a password";
    else if (password.length < 12) next.password = "Use at least 12 characters";
    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(next);
      return;
    }

    setPending(true);
    try {
      const result = await signUp({
        email,
        password,
        givenName,
        familyName,
        phone: normalizeNgPhone(phone),
      });
      if (result.needsConfirmation) {
        setStep("confirm");
        startResendCooldown();
        const msg = "Check your email for a confirmation code";
        setMessage(msg);
        toast.success(msg);
      } else {
        const session = await signIn(email, password);
        toast.success("Account created");
        router.push(postSignInPath(session));
      }
    } catch (err) {
      const badPassword = newPasswordError(err);
      if (badPassword) {
        setFieldErrors({ password: badPassword });
        focusFirstError({ password: badPassword });
      } else toast.error(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setPending(false);
    }
  }

  async function onGoogle(credential: string) {
    setPending(true);
    try {
      router.push(postSignInPath(await signInWithGoogle(credential)));
    } catch (err) {
      // They already have an account, and it asks for a code: that happens on the sign-in page.
      if (err instanceof SecondStepNeededError) router.push("/login");
      else toast.error(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setPending(false);
    }
  }

  async function onConfirm(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!code.trim()) next.code = "Enter the code from your email";
    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(next);
      return;
    }

    setPending(true);
    try {
      const session = await confirmSignUp(email, code.trim());
      router.push(postSignInPath(session));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Confirmation failed");
    } finally {
      setPending(false);
    }
  }

  async function onResend() {
    try {
      await resendConfirmationCode(email);
      startResendCooldown();
      const msg = "A new confirmation code was sent";
      setMessage(msg);
      toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not resend code");
    }
  }

  return (
    <AuthScaffold
      kicker={step === "register" ? "Join Geezee" : "Almost there"}
      title={step === "register" ? "Create account" : "Confirm email"}
      subtitle={
        step === "register"
          ? "Track orders and checkout faster."
          : "Enter the code we sent to your inbox."
      }
      footer={
        <Link href="/login" className={authLinkClass}>
          Back to sign in
        </Link>
      }
    >
      {step === "register" ? (
        <form onSubmit={onRegister} className="space-y-6 sm:space-y-5" noValidate>
          <GoogleButton onCredential={(credential) => void onGoogle(credential)} />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-4">
            <AuthField id="givenName" label="First name" error={fieldErrors.givenName}>
              <Input
                id="givenName"
                edges="line"
                name="given-name"
                autoComplete="given-name"
                required
                value={givenName}
                onChange={(e) => setGivenName(e.target.value)}
              />
            </AuthField>
            <AuthField id="familyName" label="Last name" error={fieldErrors.familyName}>
              <Input
                id="familyName"
                edges="line"
                name="family-name"
                autoComplete="family-name"
                required
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
              />
            </AuthField>
          </div>
          <PhoneField
            id="phone"
            label="Phone (WhatsApp)"
            appearance="auth"
            value={phone}
            error={fieldErrors.phone}
            onChange={setPhone}
          />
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
          <AuthField
            id="password"
            label="Password"
            hint="At least 12 characters."
            error={fieldErrors.password}
          >
            <PasswordInput
              id="password"
              name="new-password"
              autoComplete="new-password"
              minLength={12}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </AuthField>
          <button type="submit" disabled={pending} className={authPrimaryButtonClass}>
            <SpinnerButtonContent pending={pending} label="Creating account">
              Create account
            </SpinnerButtonContent>
          </button>
          <p className="text-xs leading-relaxed text-stone-500">
            By creating an account, you agree to our{" "}
            <Link href="/policies/terms" className={authLinkClass}>
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/policies/privacy" className={authLinkClass}>
              Privacy policy
            </Link>
            .
          </p>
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
    <Suspense fallback={<AuthFormSkeleton label="Loading sign up" />}>
      <SignupForm />
    </Suspense>
  );
}