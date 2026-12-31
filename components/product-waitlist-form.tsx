"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneField } from "@/components/phone-field";
import { ApiHttpError } from "@/lib/api";
import { focusFirstError } from "@/lib/focus-first-error";
import { phoneError, toE164 } from "@/lib/phone";
import { joinProductWaitlist } from "@/lib/waitlist";

type Props = {
  productSlug: string;
  productName: string;
};

export function ProductWaitlistForm({ productSlug, productName }: Props) {
  const baseId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [badPhone, setBadPhone] = useState<string | null>(null);
  const [preferredLength, setPreferredLength] = useState("");
  const [done, setDone] = useState(false);
  const [alreadyJoined, setAlreadyJoined] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const problem = phoneError(phone, { required: false, anyCountry: true });
    setBadPhone(problem);
    if (problem) {
      focusFirstError({ phone: problem }, `${baseId}-`);
      return;
    }
    setBusy(true);
    try {
      const result = await joinProductWaitlist(productSlug, {
        name: name.trim(),
        email: email.trim(),
        phone: toE164(phone) || undefined,
        preferredLength: preferredLength.trim() || undefined,
      });
      setAlreadyJoined(Boolean(result.alreadyJoined));
      setDone(true);
      if (result.alreadyJoined) {
        toast.message("You’re already on the list.");
      } else {
        toast.success("We’ll let you know when it drops.");
      }
    } catch (err) {
      if (err instanceof ApiHttpError && err.status === 409) {
        setAlreadyJoined(true);
        setDone(true);
        return;
      }
      toast.error(err instanceof Error ? err.message : "Could not join waitlist");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p
        className="rounded-none border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700"
        role="status"
      >
        {alreadyJoined ? (
          <>
            You&apos;re already on the list for{" "}
            <strong className="font-medium">{productName}</strong>.
          </>
        ) : (
          <>
            We&apos;ll let you know when{" "}
            <strong className="font-medium">{productName}</strong> drops.
          </>
        )}
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      className="space-y-3 border border-stone-200 bg-stone-50 p-4"
      aria-busy={busy}
    >
      <p id={`${baseId}-heading`} className="text-sm font-medium text-stone-900">
        Join the waitlist
      </p>
      <p className="text-xs text-stone-600">
        Be first to know when this piece is available to buy.
      </p>
      <div className="block text-sm">
        <label htmlFor={`${baseId}-name`} className="text-stone-600">
          Name
        </label>
        <Input
          id={`${baseId}-name`}
          className="mt-1"
          required
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="block text-sm">
        <label htmlFor={`${baseId}-email`} className="text-stone-600">
          Email
        </label>
        <Input
          id={`${baseId}-email`}
          className="mt-1"
          type="email"
          required
          name="email"
          spellCheck={false}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <PhoneField
        id={`${baseId}-phone`}
        label="WhatsApp (optional)"
        appearance="quiet"
        required={false}
        anyCountry
        value={phone}
        error={badPhone ?? undefined}
        onChange={(value) => {
          setPhone(value);
          setBadPhone(null);
        }}
      />
      <div className="block text-sm">
        <label htmlFor={`${baseId}-length`} className="text-stone-600">
          Preferred length (optional)
        </label>
        <Input
          id={`${baseId}-length`}
          className="mt-1"
          value={preferredLength}
          onChange={(e) => setPreferredLength(e.target.value)}
        />
      </div>
      <Button type="submit" fullWidth disabled={busy} aria-describedby={`${baseId}-heading`}>
        {busy ? "Joining…" : "Join the waitlist"}
      </Button>
    </form>
  );
}