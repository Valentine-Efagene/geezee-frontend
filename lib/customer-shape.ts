export type CustomerProfile = {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: string;
};

export type CustomerAddress = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  whatsapp: string | null;
  state: string;
  stateCode: string | null;
  city: string;
  street: string;
  landmark: string | null;
  isDefault: boolean;
};

export type CustomerAddressInput = {
  firstName: string;
  lastName: string;
  /** Left out to keep the stored number, as is `whatsapp`. */
  phone?: string;
  whatsapp?: string | null;
  state: string;
  stateCode?: string | null;
  city: string;
  street: string;
  landmark?: string | null;
  isDefault?: boolean;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function str(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function bool(value: unknown): boolean {
  return value === true || value === "true";
}

export function normalizeProfile(raw: unknown): CustomerProfile {
  const o = asRecord(raw);
  return {
    id: str(o.id) ?? "",
    email: str(o.email) ?? "",
    name: str(o.name),
    phone: str(o.phone) ?? str(o.phoneNumber) ?? str(o.phone_number),
    role: str(o.role) ?? "user",
  };
}

export function normalizeAddress(raw: unknown): CustomerAddress {
  const o = asRecord(raw);
  const street =
    str(o.street) ??
    str(o.streetAddress) ??
    str(o.street_address) ??
    str(o.address) ??
    str(o.line) ??
    "";
  return {
    id: str(o.id) ?? "",
    firstName:
      str(o.recipientFirstName) ?? str(o.firstName) ?? str(o.first_name) ?? "",
    lastName:
      str(o.recipientLastName) ?? str(o.lastName) ?? str(o.last_name) ?? "",
    phone: str(o.phone) ?? "",
    whatsapp:
      str(o.whatsappNumber) ??
      str(o.whatsapp) ??
      str(o.whatsapp_number),
    state: str(o.state) ?? str(o.stateName) ?? str(o.state_name) ?? "",
    stateCode: str(o.stateCode) ?? str(o.state_code),
    city: str(o.city) ?? str(o.lga) ?? str(o.area) ?? "",
    street: street || str(o.address) || "",
    landmark: str(o.landmark),
    isDefault: bool(o.isDefault) || bool(o.is_default) || bool(o.default),
  };
}

export function addressList(raw: unknown): CustomerAddress[] {
  if (Array.isArray(raw)) return raw.map(normalizeAddress);
  const o = asRecord(raw);
  const items = o.items ?? o.addresses ?? o.data;
  return Array.isArray(items) ? items.map(normalizeAddress) : [];
}

export function addressDisplayName(address: CustomerAddress): string {
  return `${address.firstName} ${address.lastName}`.trim();
}

export function splitProfileName(name: string | null | undefined): {
  firstName: string;
  lastName: string;
} {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0]!, lastName: "" };
  return { firstName: parts[0]!, lastName: parts.slice(1).join(" ") };
}
