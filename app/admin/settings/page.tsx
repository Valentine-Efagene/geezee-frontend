"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { sanitizeNairaInput } from "@/components/admin/product-listing-wizard/shared";
import { AdminField } from "@/components/admin/admin-field";
import { StateDeliveryFees } from "@/components/admin/state-delivery-fees";
import { useAuth } from "@/components/auth-provider";
import { PhoneField } from "@/components/phone-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminSettingsFormSkeleton } from "@/components/ui/skeleton-layouts";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import {
  getAdminShopSettings,
  updateAdminShopSettings,
  type AdminShopSettings,
} from "@/lib/admin-settings";
import { focusFirstError } from "@/lib/focus-first-error";
import { editedPhoneError, phoneToSave } from "@/lib/phone";
import { revalidateStorefrontSettings } from "@/lib/revalidate-catalog-client";

/** Null when the text is not an amount. */
function nairaToKobo(naira: string): number | null {
  const kobo = Math.round(Number.parseFloat(naira) * 100);
  return Number.isFinite(kobo) ? kobo : null;
}

/** Keyed by state code. Blank means the state uses the default fee. */
function typedStateFees(settings: AdminShopSettings): Record<string, string> {
  return Object.fromEntries(
    settings.stateDeliveryFees.map((s) => [
      s.code,
      s.feeKobo === null ? "" : String(s.feeKobo / 100),
    ]),
  );
}

const PHONE_FIELDS = ["whatsappNumber", "contactPhone"] as const;
/** The shop can use a number from any country. */
const PHONE_RULES = { required: false, anyCountry: true };

const GUIDE_FIELDS = [
  { key: "length", label: "Length guide" },
  { key: "density", label: "Density guide" },
  { key: "capSize", label: "Cap size guide" },
] as const;

type LoadState = "idle" | "loading" | "ready" | "error";

export default function AdminSettingsPage() {
  const { authReady, session } = useAuth();
  const [settings, setSettings] = useState<AdminShopSettings | null>(null);
  /** As last loaded or saved, to tell what was changed. */
  const [stored, setStored] = useState<AdminShopSettings | null>(null);
  const [phoneErrors, setPhoneErrors] = useState<Record<string, string>>({});
  // Kept as typed, so a half-finished amount is not rewritten.
  const [feeNaira, setFeeNaira] = useState("");
  const [codeAttempts, setCodeAttempts] = useState("");
  const [restocking, setRestocking] = useState("");
  const [exclusions, setExclusions] = useState("");
  const [stateFees, setStateFees] = useState<Record<string, string>>({});
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const show = useCallback((data: AdminShopSettings) => {
    setSettings(data);
    setStored(data);
    setFeeNaira(String(data.defaultDeliveryFeeKobo / 100));
    setCodeAttempts(String(data.deliveryCodeMaxAttempts));
    setRestocking(String(data.returnRules.restockingPercent ?? ""));
    setExclusions(data.returnRules.exclusions.join("\n"));
    setStateFees(typedStateFees(data));
  }, []);

  const load = useCallback(() => {
    if (!authReady || !session?.accessToken) return;
    setLoadState("loading");
    setLoadError(null);
    getAdminShopSettings()
      .then((data) => {
        show(data);
        setLoadState("ready");
      })
      .catch((err) => {
        setSettings(null);
        setLoadState("error");
        setLoadError(
          err instanceof Error ? err.message : "Could not load settings",
        );
      });
  }, [authReady, session?.accessToken, show]);

  useEffect(() => {
    load();
  }, [load]);

  async function save() {
    if (!settings || loadState !== "ready") return;
    const badPhones: Record<string, string> = {};
    for (const key of PHONE_FIELDS) {
      const problem = editedPhoneError(settings[key] ?? "", stored?.[key], PHONE_RULES);
      if (problem) badPhones[key] = problem;
    }
    setPhoneErrors(badPhones);
    if (Object.keys(badPhones).length) {
      focusFirstError(badPhones, "settings-");
      return;
    }
    const feeKobo = nairaToKobo(feeNaira);
    if (feeKobo === null) {
      toast.error("Enter a delivery fee, or 0 for free delivery");
      return;
    }
    const deliveryCodeMaxAttempts = Number(codeAttempts);
    if (deliveryCodeMaxAttempts < 3 || deliveryCodeMaxAttempts > 20) {
      toast.error("Wrong delivery codes allowed must be from 3 to 20");
      return;
    }
    if (Number(restocking) > 100) {
      toast.error("The restocking fee can't be more than 100%");
      return;
    }
    if (!exclusions.trim()) {
      toast.error("List at least one thing that can't be returned");
      return;
    }
    const stateDeliveryFees = settings.stateDeliveryFees.map((s) => {
      const typed = stateFees[s.code]?.trim();
      return { ...s, typed, feeKobo: typed ? nairaToKobo(typed) : null };
    });
    const invalid = stateDeliveryFees.find((s) => s.typed && s.feeKobo === null);
    if (invalid) {
      toast.error(`Check the delivery fee for ${invalid.name}`);
      return;
    }
    setSaving(true);
    try {
      const updated = await updateAdminShopSettings({
        contactEmail: settings.contactEmail,
        contactPhone: phoneToSave(settings.contactPhone ?? "", PHONE_RULES),
        whatsappNumber: phoneToSave(settings.whatsappNumber ?? "", PHONE_RULES),
        instagramUrl: settings.instagramUrl,
        tiktokUrl: settings.tiktokUrl,
        facebookUrl: settings.facebookUrl,
        twitterUrl: settings.twitterUrl,
        businessAddress: settings.businessAddress,
        pickupAddress: settings.pickupAddress,
        defaultDeliveryFeeKobo: feeKobo,
        deliveryCodeMaxAttempts,
        stateDeliveryFees: stateDeliveryFees.map(({ code, feeKobo }) => ({
          code,
          feeKobo,
        })),
        geonamesUsername: settings.geonamesUsername,
        lengthGuide: settings.sizeGuide.length ?? "",
        densityGuide: settings.sizeGuide.density ?? "",
        capSizeGuide: settings.sizeGuide.capSize ?? "",
        restockingPercent: restocking ? Number(restocking) : null,
        returnExclusions: exclusions,
      });
      show(updated);
      await revalidateStorefrontSettings();
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function patch(partial: Partial<AdminShopSettings>) {
    setSettings((s) => (s ? { ...s, ...partial } : s));
  }

  if (loadState === "loading" || loadState === "idle") {
    return <AdminSettingsFormSkeleton />;
  }

  if (loadState === "error" || !settings) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <h1 className="font-serif text-2xl text-stone-900">Store settings</h1>
        <p className="text-sm text-red-700" role="alert">
          {loadError ?? "Could not load settings"}
        </p>
        <Button type="button" variant="secondary" onClick={() => load()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <header>
        <h1 className="font-serif text-2xl text-stone-900">Store settings</h1>
        <p className="mt-2 text-sm text-stone-600">
          Contact details, social links, delivery and pickup.
        </p>
      </header>
      <div className="space-y-4">
        <PhoneField
          id="settings-whatsappNumber"
          label="WhatsApp number"
          appearance="quiet"
          required={false}
          anyCountry
          value={settings.whatsappNumber ?? ""}
          error={phoneErrors.whatsappNumber}
          onChange={(whatsappNumber) => patch({ whatsappNumber })}
        />
        <label className="block text-sm">
          <span className="text-stone-600">Contact email</span>
          <Input
            className="mt-1"
            type="email"
            value={settings.contactEmail ?? ""}
            onChange={(e) => patch({ contactEmail: e.target.value })}
          />
        </label>
        <PhoneField
          id="settings-contactPhone"
          label="Contact phone"
          appearance="quiet"
          required={false}
          anyCountry
          value={settings.contactPhone ?? ""}
          error={phoneErrors.contactPhone}
          onChange={(contactPhone) => patch({ contactPhone })}
        />
        <label className="block text-sm">
          <span className="text-stone-600">Business address</span>
          <Textarea
            className="mt-1"
            rows={3}
            value={settings.businessAddress ?? ""}
            onChange={(e) => patch({ businessAddress: e.target.value })}
          />
        </label>
        <div className="text-sm">
          <label className="block">
            <span className="text-stone-600">Delivery fee (₦)</span>
            <Input
              className="mt-1"
              inputMode="decimal"
              aria-describedby="delivery-fee-hint"
              value={feeNaira}
              onChange={(e) => setFeeNaira(sanitizeNairaInput(e.target.value))}
            />
          </label>
          <p id="delivery-fee-hint" className="mt-1 text-xs text-stone-500">
            For every state without its own fee below. Use 0 for free delivery.
          </p>
        </div>
        {settings.stateDeliveryFees.length > 0 ? (
          <StateDeliveryFees
            states={settings.stateDeliveryFees}
            fees={stateFees}
            defaultFee={feeNaira}
            onChange={(code, fee) =>
              setStateFees((fees) => ({ ...fees, [code]: fee }))
            }
          />
        ) : null}
        <div className="text-sm">
          <label className="block">
            <span className="text-stone-600">Wrong delivery codes allowed</span>
            <Input
              className="mt-1"
              inputMode="numeric"
              maxLength={2}
              aria-describedby="code-attempts-hint"
              value={codeAttempts}
              onChange={(e) => setCodeAttempts(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          <p id="code-attempts-hint" className="mt-1 text-xs text-stone-500">
            From 3 to 20. After this many, the rider&apos;s link locks.
          </p>
        </div>
        <div className="text-sm">
          <label className="block">
            <span className="text-stone-600">Pickup address</span>
            <Textarea
              className="mt-1"
              rows={3}
              aria-describedby="pickup-hint"
              value={settings.pickupAddress ?? ""}
              onChange={(e) => patch({ pickupAddress: e.target.value })}
            />
          </label>
          <p id="pickup-hint" className="mt-1 text-xs text-stone-500">
            Customers can choose free pickup at checkout while this is filled in.
          </p>
        </div>
        <label className="block text-sm">
          <span className="text-stone-600">Instagram URL</span>
          <Input
            className="mt-1"
            value={settings.instagramUrl ?? ""}
            onChange={(e) => patch({ instagramUrl: e.target.value })}
          />
        </label>
        <label className="block text-sm">
          <span className="text-stone-600">TikTok URL</span>
          <Input
            className="mt-1"
            value={settings.tiktokUrl ?? ""}
            onChange={(e) => patch({ tiktokUrl: e.target.value })}
          />
        </label>
      </div>
      <section className="space-y-4" aria-labelledby="returns-heading">
        <div>
          <h2 id="returns-heading" className="font-serif text-xl text-stone-900">
            Returns
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Shown in the returns policy and when you send a refund.
          </p>
        </div>
        <AdminField
          id="restocking-percent"
          label="Restocking fee (% of the product price)"
          hint="Filled in for you on a refund, where you can still change it. Leave empty for none."
        >
          <Input
            className="w-28"
            inputMode="decimal"
            maxLength={5}
            value={restocking}
            onChange={(e) => setRestocking(sanitizeNairaInput(e.target.value))}
          />
        </AdminField>
        <AdminField
          id="return-exclusions"
          label="What can't be returned"
          hint="One on each line."
        >
          <Textarea
            rows={4}
            maxLength={2000}
            value={exclusions}
            onChange={(e) => setExclusions(e.target.value)}
          />
        </AdminField>
      </section>
      <section className="space-y-4" aria-labelledby="size-guide-heading">
        <div>
          <h2 id="size-guide-heading" className="font-serif text-xl text-stone-900">
            Size guide
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Shown on every product page. Anything left empty is hidden.
          </p>
        </div>
        {GUIDE_FIELDS.map(({ key, label }) => (
          <label key={key} className="block text-sm">
            <span className="text-stone-600">{label}</span>
            <Textarea
              className="mt-1"
              rows={3}
              maxLength={2000}
              value={settings.sizeGuide[key] ?? ""}
              onChange={(e) =>
                patch({
                  sizeGuide: { ...settings.sizeGuide, [key]: e.target.value },
                })
              }
            />
          </label>
        ))}
      </section>
      <Button
        type="button"
        onClick={() => void save()}
        disabled={saving || loadState !== "ready"}
      >
        <SpinnerButtonContent pending={saving} label="Save settings">
          Save settings
        </SpinnerButtonContent>
      </Button>
    </div>
  );
}