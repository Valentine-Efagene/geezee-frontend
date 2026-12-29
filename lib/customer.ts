/**
 * Customer profile and address book. Paths follow the intended API contract;
 * keep every call in this file so a shipped path or field name is a one-line change.
 *
 * Intended:
 * - GET /me includes phone
 * - PATCH /me accepts phone (and name)
 * - GET/POST /addresses
 * - PATCH/DELETE /addresses/:id
 * - POST /addresses/:id/default
 */
import { apiFetch, ApiHttpError } from "./api";
import {
  addressList,
  normalizeAddress,
  normalizeProfile,
  type CustomerAddress,
  type CustomerAddressInput,
  type CustomerProfile,
} from "./customer-shape";

export type {
  CustomerAddress,
  CustomerAddressInput,
  CustomerProfile,
} from "./customer-shape";
export {
  addressDisplayName,
  splitProfileName,
} from "./customer-shape";

function missingEndpoint(err: unknown): boolean {
  return (
    err instanceof ApiHttpError && (err.status === 404 || err.status === 405)
  );
}

export async function fetchCustomerProfile(): Promise<CustomerProfile> {
  return normalizeProfile(await apiFetch<unknown>("/me"));
}

export async function updateCustomerProfile(body: {
  phone?: string;
  name?: string;
}): Promise<CustomerProfile> {
  try {
    return normalizeProfile(
      await apiFetch<unknown>("/me", {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    );
  } catch (err) {
    if (!missingEndpoint(err)) throw err;
    return normalizeProfile(
      await apiFetch<unknown>("/customer/profile", {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    );
  }
}

export async function listCustomerAddresses(): Promise<CustomerAddress[]> {
  return addressList(await apiFetch<unknown>("/addresses"));
}

function toApiAddress(body: CustomerAddressInput) {
  return {
    recipientFirstName: body.firstName,
    recipientLastName: body.lastName,
    phone: body.phone,
    whatsappNumber: body.whatsapp ?? null,
    state: body.state,
    city: body.city,
    address: body.street,
    landmark: body.landmark ?? null,
    isDefault: body.isDefault ?? false,
  };
}

export async function createCustomerAddress(
  body: CustomerAddressInput,
): Promise<CustomerAddress> {
  return normalizeAddress(
    await apiFetch<unknown>("/addresses", {
      method: "POST",
      body: JSON.stringify(toApiAddress(body)),
    }),
  );
}

export async function updateCustomerAddress(
  id: string,
  body: CustomerAddressInput,
): Promise<CustomerAddress> {
  return normalizeAddress(
    await apiFetch<unknown>(`/addresses/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(toApiAddress(body)),
    }),
  );
}

export async function deleteCustomerAddress(id: string): Promise<void> {
  await apiFetch<void>(`/addresses/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function setDefaultCustomerAddress(
  id: string,
): Promise<CustomerAddress | void> {
  const raw = await apiFetch<unknown>(
    `/addresses/${encodeURIComponent(id)}/default`,
    { method: "POST" },
  );
  return raw ? normalizeAddress(raw) : undefined;
}
