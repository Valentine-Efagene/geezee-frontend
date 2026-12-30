"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { AccountCardsSkeleton } from "@/components/account/account-skeleton";
import { ProofForm } from "@/components/account/proof-form";
import { TwoStepSection } from "@/components/account/two-step-section";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { PlainLink } from "@/components/ui/plain-link";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  confirmEmailChange,
  deleteAccount,
  exportAccount,
  fetchAccountSecurity,
  requestEmailChange,
  signOutEverywhere,
  type AccountSecurity,
} from "@/lib/account-security";
import { forceLogout } from "@/lib/auth";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border border-stone-200 bg-white p-4 text-sm text-stone-700 sm:p-6">
      <h2 className="font-serif text-xl text-stone-900">{title}</h2>
      {children}
    </section>
  );
}

export default function SecurityPage() {
  const { authReady, session } = useAuth();
  const router = useRouter();
  const [security, setSecurity] = useState<AccountSecurity | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const signedIn = Boolean(session);

  useEffect(() => {
    if (!authReady) return;
    if (!signedIn) {
      router.replace("/login?from=/settings/security");
      return;
    }
    let stale = false;
    fetchAccountSecurity()
      .then((loaded) => {
        if (!stale) setSecurity(loaded);
      })
      .catch(() => {
        if (!stale) setFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [authReady, signedIn, router, attempt]);

  if (failed) {
    return (
      <div>
        <h1 className="font-serif text-2xl text-stone-900">Security</h1>
        <p role="alert" className="mt-4 text-sm text-red-700">
          Your security settings did not load.
        </p>
        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );
  }
  if (!session || !security) {
    return <AccountCardsSkeleton label="Loading security settings" cards={4} />;
  }

  const isOwner = session.role === "admin";

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-serif text-2xl text-stone-900">Security</h1>
      {security.secondFactorRequired && !security.secondFactorOn ? (
        <p
          role="status"
          className="border-l-2 border-stone-900 bg-white py-3 pl-4 text-sm text-stone-800"
        >
          Turn on two-step sign-in to open the dashboard.
        </p>
      ) : null}

      {!security.hasPassword ? (
        <Section title="Password">
          <p className="mt-2">
            You sign in with Google. Create a password to change anything else
            on this page.
          </p>
          <PlainLink href="/forgot-password" tone="emphasis" className="mt-3">
            Create a password
          </PlainLink>
        </Section>
      ) : (
        <>
          <Section title="Two-step sign-in">
            <TwoStepSection
              security={security}
              onChange={() => setAttempt((n) => n + 1)}
              isOwner={isOwner}
            />
          </Section>
          <Section title="Password">
            <PlainLink href="/settings/password" tone="emphasis" className="mt-3">
              Change password
            </PlainLink>
          </Section>
          {isOwner ? null : (
            <Section title="Email">
              <EmailChange
                current={session.email}
                askForCode={security.secondFactorOn}
              />
            </Section>
          )}
        </>
      )}

      <Section title="Your devices">
        <SignOutEverywhere />
      </Section>
      <Section title="Your data">
        <DownloadData />
        {isOwner || !security.hasPassword ? null : (
          <DeleteAccount askForCode={security.secondFactorOn} />
        )}
      </Section>
    </div>
  );
}

function EmailChange({
  current,
  askForCode,
}: {
  current: string;
  askForCode: boolean;
}) {
  const [step, setStep] = useState<"idle" | "ask" | "code">("idle");
  const [next, setNext] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function confirm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("email-code")).trim();
    setPending(true);
    setError("");
    try {
      await confirmEmailChange(code);
      setStep("idle");
      toast.success("Email changed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not work. Try again.");
    }
    setPending(false);
  }

  return (
    <>
      <p className="mt-2 break-all">{current}</p>
      {step === "idle" ? (
        <Button variant="secondary" className="mt-4" onClick={() => setStep("ask")}>
          Change email
        </Button>
      ) : step === "ask" ? (
        <ProofForm
          askForCode={askForCode}
          submitLabel="Send code"
          onCancel={() => setStep("idle")}
          onSubmit={async (proof, form) => {
            const email = String(form.get("new-email")).trim();
            await requestEmailChange(email, proof);
            setNext(email);
            setStep("code");
          }}
        >
          <div>
            <label htmlFor="new-email" className="text-sm font-medium">
              New email
            </label>
            <Input
              id="new-email"
              name="new-email"
              type="email"
              className="mt-1"
              autoComplete="email"
              required
            />
          </div>
        </ProofForm>
      ) : (
        <form className="mt-4 max-w-md space-y-4" onSubmit={(e) => void confirm(e)}>
          <p role="status">
            We sent a code to <span className="break-all">{next}</span>.
          </p>
          <div>
            <label htmlFor="email-code" className="text-sm font-medium">
              Code
            </label>
            <Input
              id="email-code"
              name="email-code"
              className="mt-1"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
            />
          </div>
          {error ? (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={pending}>
              <SpinnerButtonContent pending={pending} label="Changing email">
                Confirm new email
              </SpinnerButtonContent>
            </Button>
            <Button variant="ghost" disabled={pending} onClick={() => setStep("idle")}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </>
  );
}

function SignOutEverywhere() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  return (
    <>
      <p className="mt-2">
        Lost a phone, or used a shared computer? End every session, this one
        included.
      </p>
      <Button variant="secondary" className="mt-4" onClick={() => setOpen(true)}>
        Sign out of all devices
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Sign out of all devices?"
        description="You will need to sign in again here too."
        confirmLabel="Sign out"
        confirming={pending}
        onConfirm={async () => {
          setPending(true);
          try {
            await signOutEverywhere();
            forceLogout("signed_out_everywhere");
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Could not sign out. Try again.");
            setPending(false);
          }
        }}
      />
    </>
  );
}

function DownloadData() {
  const [pending, setPending] = useState(false);

  async function download() {
    setPending(true);
    try {
      const data = await exportAccount();
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      const link = Object.assign(document.createElement("a"), {
        href: url,
        download: "geezee-my-data.json",
      });
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not prepare your data. Try again.");
    }
    setPending(false);
  }

  return (
    <>
      <p className="mt-2">
        Your profile, addresses, orders, reviews and wishlist, in one file.
      </p>
      <Button
        variant="secondary"
        className="mt-4"
        disabled={pending}
        onClick={() => void download()}
      >
        <SpinnerButtonContent pending={pending} label="Preparing your data">
          Download my data
        </SpinnerButtonContent>
      </Button>
    </>
  );
}

function DeleteAccount({ askForCode }: { askForCode: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-6 border-t border-stone-200 pt-6">
      <h3 className="font-medium text-stone-900">Delete account</h3>
      <p className="mt-2">
        This removes your profile, addresses, wishlist and reviews for good. We
        keep past orders for our tax records, and anything on its way still
        reaches you.
      </p>
      {open ? (
        <ProofForm
          askForCode={askForCode}
          submitLabel="Delete my account"
          destructive
          onCancel={() => setOpen(false)}
          onSubmit={async (proof) => {
            await deleteAccount(proof);
            forceLogout("account_deleted");
          }}
        />
      ) : (
        <Button variant="secondary" className="mt-4" onClick={() => setOpen(true)}>
          Delete account
        </Button>
      )}
    </div>
  );
}
