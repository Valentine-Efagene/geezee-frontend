"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { Input } from "@/components/ui/input";
import { changePassword } from "@/lib/auth";

export default function ChangePasswordPage() {
  const { session } = useAuth();
  const router = useRouter();
  const [previousPassword, setPreviousPassword] = useState("");
  const [proposedPassword, setProposedPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!session) {
      router.replace("/login");
    }
  }, [session, router]);

  if (!session) {
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setPending(true);
    try {
      await changePassword(previousPassword, proposedPassword);
      setMessage("Password updated");
      setPreviousPassword("");
      setProposedPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change password");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
        ← Dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Change password</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label className="text-sm font-medium">Current password</label>
          <Input
            type="password"
            required
            className="mt-1"
            value={previousPassword}
            onChange={(e) => setPreviousPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium">New password</label>
          <Input
            type="password"
            required
            minLength={12}
            className="mt-1"
            value={proposedPassword}
            onChange={(e) => setProposedPassword(e.target.value)}
          />
        </div>
        {message ? <p className="text-sm text-green-700">{message}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <Button type="submit" disabled={pending} fullWidth>
          <SpinnerButtonContent pending={pending} label="Updating password">
            Update password
          </SpinnerButtonContent>
        </Button>
      </form>
    </div>
  );
}
