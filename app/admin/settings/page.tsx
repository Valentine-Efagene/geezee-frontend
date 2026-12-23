"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { sanitizeNairaInput } from "@/components/admin/product-listing-wizard/shared";
import { useAuth } from "@/components/auth-provider";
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
import { revalidateStorefrontSettings } from "@/lib/revalidate-catalog-client";

type LoadState = "idle" | "loading" | "ready" | "error";

export default function AdminSettingsPage() {
  const { authReady, session } = useAuth();
  const [settings, setSettings] = useState<AdminShopSettings | null>(null);
  // Kept as typed, so a half-finished amount is not rewritten.
  const [feeNaira, setFeeNaira] = useState("");
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    if (!authReady || !session?.accessToken) return;
    setLoadState("loading");
    setLoadError(null);
    getAdminShopSettings()
      .then((data) => {
        setSettings(data);
        setFeeNaira(String(data.defaultDeliveryFeeKobo / 100));
        setLoadState("ready");
      })
      .catch((err) => {
        setSettings(null);
        setLoadState("error");
        setLoadError(
          err instanceof Error ? err.message : "Could not load settings",
        );
      });
  }, [authReady, session?.accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  async function save() {
    if (!settings || loadState !== "ready") return;
    const feeKobo = Math.round(Number.parseFloat(feeNaira) * 100);
    if (!Number.isFinite(feeKobo)) {
      toast.error("Enter a delivery fee, or 0 for free delivery");
      return;
    }
    setSaving(true);
    try {
      const updated = await updateAdminShopSettings({
        contactEmail: settings.contactEmail,
        contactPhone: settings.contactPhone,
        whatsappNumber: settings.whatsappNumber,
        instagramUrl: settings.instagramUrl,
        tiktokUrl: settings.tiktokUrl,
        facebookUrl: settings.facebookUrl,
        twitterUrl: settings.twitterUrl,
        businessAddress: settings.businessAddress,
        pickupAddress: settings.pickupAddress,
        defaultDeliveryFeeKobo: feeKobo,
        geonamesUsername: settings.geonamesUsername,
      });
      setSettings(updated);
      setFeeNaira(String(updated.defaultDeliveryFeeKobo / 100));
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
        <p className="text-sm text-red-600" role="alert">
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
          Contact details, social links, delivery fee and pickup.
        </p>
      </header>
      <div className="space-y-4">
        <label className="block text-sm">
          <span className="text-stone-600">WhatsApp number (E.164)</span>
          <Input
            className="mt-1"
            value={settings.whatsappNumber ?? ""}
            onChange={(e) => patch({ whatsappNumber: e.target.value })}
          />
        </label>
        <label className="block text-sm">
          <span className="text-stone-600">Contact email</span>
          <Input
            className="mt-1"
            type="email"
            value={settings.contactEmail ?? ""}
            onChange={(e) => patch({ contactEmail: e.target.value })}
          />
        </label>
        <label className="block text-sm">
          <span className="text-stone-600">Contact phone</span>
          <Input
            className="mt-1"
            value={settings.contactPhone ?? ""}
            onChange={(e) => patch({ contactPhone: e.target.value })}
          />
        </label>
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
            Added to every delivery order. Use 0 for free delivery.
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