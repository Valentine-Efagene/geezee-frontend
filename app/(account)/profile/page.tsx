"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AccountFormSkeleton } from "@/components/account/account-skeleton";
import { useAuth } from "@/components/auth-provider";
import { PhoneField } from "@/components/phone-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  fetchCustomerProfile,
  updateCustomerProfile,
} from "@/lib/customer";
import { focusFirstError } from "@/lib/focus-first-error";
import { editedPhoneError, phoneToSave } from "@/lib/phone";

export default function ProfilePage() {
  const { authReady, session } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savedPhone, setSavedPhone] = useState("");
  const [email, setEmail] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    let stale = false;
    fetchCustomerProfile()
      .then((profile) => {
        if (stale) return;
        setName(profile.name ?? session.name ?? "");
        setPhone(profile.phone ?? "");
        setSavedPhone(profile.phone ?? "");
        setEmail(profile.email || session.email);
        setLoaded(true);
      })
      .catch((err) => {
        if (stale) return;
        setLoadError(
          err instanceof Error ? err.message : "Could not load your profile",
        );
      });
    return () => {
      stale = true;
    };
  }, [authReady, session, router, attempt]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!loaded) return;
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Enter your name";
    const phoneError = editedPhoneError(phone, savedPhone);
    if (phoneError) next.phone = phoneError;
    setFieldErrors(next);
    if (Object.keys(next).length) {
      focusFirstError(next, "profile-");
      return;
    }

    setPending(true);
    try {
      const saved = await updateCustomerProfile({
        name: name.trim(),
        phone: phoneToSave(phone),
      });
      setName(saved.name ?? name.trim());
      setPhone(saved.phone ?? phone);
      setSavedPhone(saved.phone ?? phone);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setPending(false);
    }
  }

  if (!authReady || !session) {
    return <AccountFormSkeleton label="Loading profile" />;
  }

  if (loadError) {
    return (
      <div className="max-w-md">
        <h1 className="font-serif text-2xl text-stone-900">Profile</h1>
        <p className="mt-4 text-sm text-red-700" role="alert">
          {loadError}
        </p>
        <Button
          type="button"
          className="mt-4"
          variant="secondary"
          onClick={() => {
            setLoaded(false);
            setLoadError(null);
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (!loaded) {
    return <AccountFormSkeleton label="Loading profile" />;
  }

  return (
    <div className="max-w-md">
      <h1 className="font-serif text-2xl text-stone-900">Profile</h1>
      <p className="mt-2 text-sm text-stone-600">
        Your name and phone are used for orders and delivery updates.
      </p>
      <form onSubmit={(e) => void onSubmit(e)} className="mt-8 space-y-4" noValidate>
        <div>
          <label htmlFor="profile-name" className="text-sm font-medium">
            Name
          </label>
          <Input
            id="profile-name"
            name="name"
            className="mt-1"
            value={name}
            disabled={!loaded || pending}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
          {fieldErrors.name ? (
            <p className="mt-1.5 text-xs text-red-700">{fieldErrors.name}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="profile-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="profile-email"
            name="email"
            type="email"
            className="mt-1"
            value={email}
            disabled
            readOnly
            autoComplete="email"
          />
        </div>
        <PhoneField
          id="profile-phone"
          label="Phone"
          value={phone}
          disabled={!loaded || pending}
          error={fieldErrors.phone}
          onChange={setPhone}
        />
        <Button type="submit" disabled={!loaded || pending} fullWidth>
          <SpinnerButtonContent pending={pending} label="Saving profile">
            Save profile
          </SpinnerButtonContent>
        </Button>
      </form>
    </div>
  );
}
