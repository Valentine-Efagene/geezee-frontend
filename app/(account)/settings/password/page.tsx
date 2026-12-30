"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { AccountFormSkeleton } from "@/components/account/account-skeleton";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { PasswordInput } from "@/components/auth/password-input";
import { changePassword } from "@/lib/auth";

export default function ChangePasswordPage() {
  const { authReady, session } = useAuth();
  const router = useRouter();
  const [previousPassword, setPreviousPassword] = useState("");
  const [proposedPassword, setProposedPassword] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      router.replace("/login");
    }
  }, [authReady, session, router]);

  if (!authReady || !session) {
    return <AccountFormSkeleton label="Loading account" />;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      await changePassword(previousPassword, proposedPassword);
      toast.success("Password updated");
      setPreviousPassword("");
      setProposedPassword("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not change password",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="max-w-md">
      <h1 className="font-serif text-2xl text-stone-900">Change password</h1>
      <p className="mt-2 text-sm text-stone-600">
        Use at least 12 characters for your new password.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {/* Tells password managers which account the new password is for. */}
        <input
          type="email"
          name="email"
          autoComplete="username"
          value={session.email}
          readOnly
          hidden
        />
        <div>
          <label htmlFor="current-password" className="text-sm font-medium">
            Current password
          </label>
          <PasswordInput
            id="current-password"
            name="current-password"
            edges="soft"
            autoComplete="current-password"
            required
            className="mt-1"
            value={previousPassword}
            onChange={(e) => setPreviousPassword(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="new-password" className="text-sm font-medium">
            New password
          </label>
          <PasswordInput
            id="new-password"
            name="new-password"
            edges="soft"
            autoComplete="new-password"
            required
            minLength={12}
            className="mt-1"
            value={proposedPassword}
            onChange={(e) => setProposedPassword(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={pending} fullWidth>
          <SpinnerButtonContent pending={pending} label="Updating password">
            Update password
          </SpinnerButtonContent>
        </Button>
      </form>
    </div>
  );
}
