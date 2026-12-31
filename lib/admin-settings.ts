import type { ReturnRules, SizeGuide } from "@/lib/store-settings";
import { apiFetch, publicApiFetch } from "@/lib/api";

/** `feeKobo` is null when the state uses the default fee. */
export type StateDeliveryFee = {
  code: string;
  name: string;
  feeKobo: number | null;
};

export type AdminShopSettings = {
  defaultDeliveryFeeKobo: number;
  /** Wrong delivery codes before a rider's link locks. */
  deliveryCodeMaxAttempts: number;
  stateDeliveryFees: StateDeliveryFee[];
  geonamesUsername: string | null;
  pickupAddress: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  whatsappNumber: string | null;
  whatsappUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  facebookUrl: string | null;
  twitterUrl: string | null;
  businessAddress: string | null;
  /** Shown on every product page. Each part is hidden while empty. */
  sizeGuide: SizeGuide;
  returnRules: ReturnRules;
  updatedAt: string;
};

const CONTACT_KEYS = [
  "contactEmail",
  "contact_email",
  "contactPhone",
  "contact_phone",
  "whatsappNumber",
  "whatsapp_number",
  "instagramUrl",
  "instagram_url",
  "tiktokUrl",
  "tiktok_url",
  "facebookUrl",
  "facebook_url",
  "twitterUrl",
  "twitter_url",
  "businessAddress",
  "business_address",
] as const;

function readNullableString(
  o: Record<string, unknown>,
  camel: string,
  snake: string,
): string | null {
  const v = o[camel] ?? o[snake];
  if (v === null || v === undefined) return null;
  if (typeof v !== "string") return String(v).trim() || null;
  const t = v.trim();
  return t.length > 0 ? t : null;
}

export function normalizeAdminShopSettings(raw: unknown): AdminShopSettings {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid settings response from server");
  }
  const o = raw as Record<string, unknown>;
  const feeRaw = o.defaultDeliveryFeeKobo ?? o.default_delivery_fee_kobo;
  const defaultDeliveryFeeKobo =
    typeof feeRaw === "number" && Number.isFinite(feeRaw) ? feeRaw : 0;

  const updatedRaw = o.updatedAt ?? o.updated_at;
  const updatedAt =
    typeof updatedRaw === "string" && updatedRaw.trim()
      ? updatedRaw
      : new Date(0).toISOString();

  const whatsappNumber = readNullableString(
    o,
    "whatsappNumber",
    "whatsapp_number",
  );
  const whatsappUrlRaw = readNullableString(o, "whatsappUrl", "whatsapp_url");

  return {
    defaultDeliveryFeeKobo,
    deliveryCodeMaxAttempts: Number(o.deliveryCodeMaxAttempts ?? 5),
    stateDeliveryFees: Array.isArray(o.stateDeliveryFees)
      ? (o.stateDeliveryFees as StateDeliveryFee[])
      : [],
    geonamesUsername: readNullableString(o, "geonamesUsername", "geonames_username"),
    pickupAddress: readNullableString(o, "pickupAddress", "pickup_address"),
    contactEmail: readNullableString(o, "contactEmail", "contact_email"),
    contactPhone: readNullableString(o, "contactPhone", "contact_phone"),
    whatsappNumber,
    whatsappUrl:
      whatsappUrlRaw ??
      (whatsappNumber
        ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`
        : null),
    instagramUrl: readNullableString(o, "instagramUrl", "instagram_url"),
    tiktokUrl: readNullableString(o, "tiktokUrl", "tiktok_url"),
    facebookUrl: readNullableString(o, "facebookUrl", "facebook_url"),
    twitterUrl: readNullableString(o, "twitterUrl", "twitter_url"),
    businessAddress: readNullableString(
      o,
      "businessAddress",
      "business_address",
    ),
    sizeGuide: (o.sizeGuide as SizeGuide | undefined) ?? {
      length: null,
      density: null,
      capSize: null,
    },
    returnRules: (o.returnRules as ReturnRules | undefined) ?? {
      restockingPercent: null,
      exclusions: [],
    },
    updatedAt,
  };
}

function adminPayloadIncludesContactFields(o: Record<string, unknown>): boolean {
  return CONTACT_KEYS.some((k) => k in o);
}

function contactFieldsAreEmpty(s: AdminShopSettings): boolean {
  return (
    !s.contactEmail &&
    !s.contactPhone &&
    !s.whatsappNumber &&
    !s.instagramUrl &&
    !s.tiktokUrl &&
    !s.facebookUrl &&
    !s.twitterUrl &&
    !s.businessAddress
  );
}

type PublicStoreContact = Pick<
  AdminShopSettings,
  | "contactEmail"
  | "contactPhone"
  | "whatsappNumber"
  | "whatsappUrl"
  | "instagramUrl"
  | "tiktokUrl"
  | "facebookUrl"
  | "twitterUrl"
  | "businessAddress"
  | "updatedAt"
>;

async function mergeContactFromPublicStore(
  settings: AdminShopSettings,
): Promise<AdminShopSettings> {
  const pub = await publicApiFetch<PublicStoreContact>("/settings/store");
  const pubHasContact =
    Boolean(pub.whatsappNumber) ||
    Boolean(pub.contactEmail) ||
    Boolean(pub.instagramUrl) ||
    Boolean(pub.contactPhone) ||
    Boolean(pub.businessAddress) ||
    Boolean(pub.tiktokUrl) ||
    Boolean(pub.facebookUrl) ||
    Boolean(pub.twitterUrl);
  if (!pubHasContact) return settings;
  return {
    ...settings,
    contactEmail: pub.contactEmail,
    contactPhone: pub.contactPhone,
    whatsappNumber: pub.whatsappNumber,
    whatsappUrl: pub.whatsappUrl,
    instagramUrl: pub.instagramUrl,
    tiktokUrl: pub.tiktokUrl,
    facebookUrl: pub.facebookUrl,
    twitterUrl: pub.twitterUrl,
    businessAddress: pub.businessAddress,
    updatedAt: pub.updatedAt || settings.updatedAt,
  };
}

/** Load shop settings for the admin form (authenticated admin GET + store contact fallback). */
export async function getAdminShopSettings(): Promise<AdminShopSettings> {
  const raw = await apiFetch<unknown>("/admin/settings");
  const o =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  let settings = normalizeAdminShopSettings(raw);

  const needsPublicFallback =
    !adminPayloadIncludesContactFields(o) || contactFieldsAreEmpty(settings);
  if (needsPublicFallback) {
    settings = await mergeContactFromPublicStore(settings);
  }

  return settings;
}

export function updateAdminShopSettings(
  body: Partial<
    Omit<
      AdminShopSettings,
      "whatsappUrl" | "updatedAt" | "stateDeliveryFees" | "sizeGuide" | "returnRules"
    > & {
      stateDeliveryFees: Omit<StateDeliveryFee, "name">[];
      lengthGuide: string;
      densityGuide: string;
      capSizeGuide: string;
      restockingPercent: number | null;
      /** One on each line. */
      returnExclusions: string;
    }
  >,
) {
  return apiFetch<unknown>("/admin/settings", {
    method: "PATCH",
    body: JSON.stringify(body),
  }).then((raw) => normalizeAdminShopSettings(raw));
}