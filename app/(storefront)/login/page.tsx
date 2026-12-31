"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthField } from "@/components/auth/auth-field";
import { AuthScaffold } from "@/components/auth/auth-scaffold";
import {
  authFormErrorClass,
  authLinkClass,
  authNoticeClass,
  authPrimaryButtonClass,
} from "@/components/auth/auth-styles";
import { GoogleButton } from "@/components/auth/google-button";
import { SecondStepForm } from "@/components/auth/second-step-form";
import { PasswordInput } from "@/components/auth/password-input";
import { useAuth } from "@/components/auth-provider";
import { Input } from "@/components/ui/input";
import { AuthFormSkeleton } from "@/components/ui/skeleton-layouts";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  SecondStepNeededError,
  signInWithGoogle,
  UserNotConfirmedError,
  type AuthSession,
} from "@/lib/auth";
import { focusFirstError } from "@/lib/focus-first-error";
import { postSignInPath } from "@/lib/post-sign-in-path";

function LoginForm() {
  const { signIn } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const reason = searchParams.get("reason");
  const [notice, setNotice] = useState(
    reason === "session_expired"
      ? "Your session expired. Please sign in again."
      : reason === "password_changed"
        ? "Password updated. Sign in with your new password."
        : reason === "signed_out_everywhere"
          ? "You are signed out on all devices."
          : reason === "account_deleted"
            ? "Your account is deleted."
            : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [pending, setPending] = useState(false);
  const [challenge, setChallenge] = useState<string | null>(null);

  function enter(session: AuthSession) {
    router.push(postSignInPath(session, searchParams.get("from")));
  }

  async function onGoogle(credential: string) {
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      enter(await signInWithGoogle(credential));
    } catch (err) {
      if (err instanceof SecondStepNeededError) setChallenge(err.challenge);
      else setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setPending(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const next: Record<string, string> = {};
    if (!email.trim()) next.email = "Enter your email";
    if (!password) next.password = "Enter your password";
    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(next);
      return;
    }

    setPending(true);
    try {
      enter(await signIn(email, password));
    } catch (err) {
      if (err instanceof SecondStepNeededError) {
        setPassword("");
        setChallenge(err.challenge);
        return;
      }
      if (err instanceof UserNotConfirmedError) {
        const params = new URLSearchParams({
          confirm: "1",
          email: err.email || email,
        });
        router.push(`/signup?${params.toString()}`);
        return;
      }
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setPending(false);
    }
  }

  if (challenge) {
    return (
      <AuthScaffold title="Enter your code" kicker="Two-step sign-in">
        <SecondStepForm
          challenge={challenge}
          onDone={enter}
          onRestart={(reason) => {
            setChallenge(null);
            setNotice(reason ?? null);
          }}
        />
      </AuthScaffold>
    );
  }

  return (
    <AuthScaffold
      title="Sign in"
      subtitle="Welcome back."
      footer={
        <>
          No account?{" "}
          <Link href="/signup" className={authLinkClass}>
            Create one
          </Link>
        </>
      }
    >
      <GoogleButton onCredential={(credential) => void onGoogle(credential)} />
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {notice ? (
          <p className={authNoticeClass} role="status">
            {notice}
          </p>
        ) : null}

        <AuthField
          id="email"
          label="Email"
          error={fieldErrors.email}
        >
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
          error={fieldErrors.password}
          labelAside={
            <Link href="/forgot-password" className={`text-xs ${authLinkClass}`}>
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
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
          <SpinnerButtonContent pending={pending} label="Signing in">
            Sign in
          </SpinnerButtonContent>
        </button>
      </form>
    </AuthScaffold>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton label="Loading sign in" />}>
      <LoginForm />
    </Suspense>
  );
}