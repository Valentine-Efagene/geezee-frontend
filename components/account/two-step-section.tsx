"use client";

import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { toast } from "sonner";
import { ProofForm } from "@/components/account/proof-form";
import { Button, linkButtonClassName } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlainLink } from "@/components/ui/plain-link";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { copyText } from "@/lib/copy-text";
import {
  disableSecondFactor,
  enableSecondFactor,
  newRecoveryCodes,
  setUpSecondFactor,
  type AccountSecurity,
} from "@/lib/account-security";

type Step =
  | { name: "idle" }
  | { name: "password" | "off" | "codes" }
  | { name: "scan"; secret: string; otpauthUrl: string }
  | { name: "save"; codes: string[] };

/** Turning two-step sign-in on and off, and the codes for a lost phone. */
export function TwoStepSection({
  security,
  isOwner,
  onChange,
}: {
  security: AccountSecurity;
  isOwner: boolean;
  onChange: () => void;
}) {
  const [step, setStep] = useState<Step>({ name: "idle" });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const idle = () => setStep({ name: "idle" });

  async function turnOn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("app-code")).trim();
    setPending(true);
    setError("");
    try {
      setStep({ name: "save", codes: await enableSecondFactor(code) });
      onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not work. Try again.");
    }
    setPending(false);
  }

  if (step.name === "save") {
    return (
      <div className="mt-3 space-y-4">
        <p role="status" className="text-stone-900">
          Two-step sign-in is on. Save these recovery codes somewhere safe. Each
          one signs you in once if you lose your phone, and we cannot show them
          again.
        </p>
        <ul
          aria-label="Recovery codes"
          className="grid grid-cols-2 gap-2 border border-stone-200 bg-stone-50 p-4 font-mono text-stone-900"
        >
          {step.codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              copyText(step.codes.join("\n"))
                .then(() => toast.success("Codes copied"))
                .catch(() => toast.error("Could not copy. Write them down."));
            }}
          >
            Copy codes
          </Button>
          {isOwner ? (
            <PlainLink
              href="/admin"
              tone="default"
              className={linkButtonClassName({ variant: "primary" })}
            >
              I saved them, open the dashboard
            </PlainLink>
          ) : (
            <Button onClick={idle}>I saved them</Button>
          )}
        </div>
      </div>
    );
  }

  if (step.name === "scan") {
    return (
      <form className="mt-3 max-w-md space-y-4" onSubmit={(e) => void turnOn(e)}>
        <p>
          Scan this with an authenticator app, such as Google Authenticator, then
          enter the six digits it shows.
        </p>
        <div className="inline-block border border-stone-200 bg-white p-4">
          <QRCodeSVG
            value={step.otpauthUrl}
            size={176}
            role="img"
            aria-label="QR code for your authenticator app"
          />
        </div>
        <p>
          Cannot scan? Enter this key by hand:{" "}
          <span className="break-all font-mono text-stone-900" data-testid="totp-key">
            {step.secret}
          </span>
        </p>
        <div>
          <label htmlFor="app-code" className="text-sm font-medium">
            Code from your app
          </label>
          <Input
            id="app-code"
            name="app-code"
            className="mt-1"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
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
            <SpinnerButtonContent pending={pending} label="Turning on">
              Turn on
            </SpinnerButtonContent>
          </Button>
          <Button variant="ghost" disabled={pending} onClick={idle}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  if (step.name === "password") {
    return (
      <ProofForm
        askForCode={false}
        submitLabel="Continue"
        onCancel={idle}
        onSubmit={async ({ password }) => {
          setStep({ name: "scan", ...(await setUpSecondFactor(password)) });
        }}
      />
    );
  }

  if (step.name === "off" || step.name === "codes") {
    const off = step.name === "off";
    return (
      <ProofForm
        askForCode
        submitLabel={off ? "Turn off" : "Get new codes"}
        destructive={off}
        onCancel={idle}
        onSubmit={async (proof) => {
          if (off) {
            await disableSecondFactor(proof);
            toast.success("Two-step sign-in is off");
            idle();
          } else {
            setStep({ name: "save", codes: await newRecoveryCodes(proof) });
          }
          onChange();
        }}
      />
    );
  }

  return security.secondFactorOn ? (
    <>
      <p className="mt-2">
        On. Signing in needs your password and a code from your phone.
        {" "}
        {security.recoveryCodesLeft}{" "}
        {security.recoveryCodesLeft === 1 ? "recovery code" : "recovery codes"} left.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setStep({ name: "codes" })}>
          New recovery codes
        </Button>
        {security.secondFactorRequired ? null : (
          <Button variant="ghost" onClick={() => setStep({ name: "off" })}>
            Turn off two-step sign-in
          </Button>
        )}
      </div>
    </>
  ) : (
    <>
      <p className="mt-2">
        Off. Add a code from your phone, so a stolen password is not enough to
        get in.
      </p>
      <Button className="mt-4" onClick={() => setStep({ name: "password" })}>
        Turn on two-step sign-in
      </Button>
    </>
  );
}
