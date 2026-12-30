"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AccountCardsSkeleton } from "@/components/account/account-skeleton";
import { AddressCard } from "@/components/address-card";
import {
  AddressForm,
  addressFormToInput,
  emptyAddressForm,
  useGeoStates,
  validateAddressForm,
  type AddressFormValue,
} from "@/components/address-form";
import { useAuth } from "@/components/auth-provider";
import { MapPin, Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  createCustomerAddress,
  deleteCustomerAddress,
  fetchCustomerProfile,
  listCustomerAddresses,
  setDefaultCustomerAddress,
  updateCustomerAddress,
  type CustomerAddress,
} from "@/lib/customer";
import { splitProfileName } from "@/lib/customer-shape";
import { focusFirstError } from "@/lib/focus-first-error";

export default function AddressesPage() {
  const { authReady, session } = useAuth();
  const router = useRouter();
  const states = useGeoStates();
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState<CustomerAddress | "new" | null>(null);
  const [form, setForm] = useState<AddressFormValue>(emptyAddressForm());
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [prefill, setPrefill] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    let stale = false;
    Promise.all([listCustomerAddresses(), fetchCustomerProfile()])
      .then(([list, profile]) => {
        if (stale) return;
        setAddresses(list);
        const names = splitProfileName(profile.name ?? session.name);
        setPrefill({
          firstName: names.firstName,
          lastName: names.lastName,
          phone: profile.phone ?? "",
        });
        setLoaded(true);
      })
      .catch((err) => {
        if (stale) return;
        setLoadError(
          err instanceof Error ? err.message : "Could not load addresses",
        );
      });
    return () => {
      stale = true;
    };
  }, [authReady, session, router, attempt]);

  function startNew() {
    setEditing("new");
    setFieldErrors({});
    setForm(
      emptyAddressForm({
        ...prefill,
        isDefault: addresses.length === 0,
      }),
    );
  }

  function startEdit(address: CustomerAddress) {
    setEditing(address);
    setFieldErrors({});
    const stateCode =
      address.stateCode ??
      states.find((s) => s.name === address.state)?.code ??
      "";
    setForm(
      emptyAddressForm({
        firstName: address.firstName,
        lastName: address.lastName,
        phone: address.phone,
        whatsapp: address.whatsapp ?? "",
        stateCode,
        city: address.city,
        street: address.street,
        landmark: address.landmark ?? "",
        isDefault: address.isDefault,
      }),
    );
  }

  async function save() {
    const errors = validateAddressForm(
      form,
      editing && editing !== "new" ? editing : undefined,
    );
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      focusFirstError(errors, "account-address-");
      return;
    }
    setBusy(true);
    try {
      const body = addressFormToInput(form, states);
      if (editing && editing !== "new") {
        await updateCustomerAddress(editing.id, body);
      } else {
        await createCustomerAddress(body);
      }
      setAddresses(await listCustomerAddresses());
      setEditing(null);
      toast.success("Address saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save address");
    } finally {
      setBusy(false);
    }
  }

  async function makeDefault(id: string) {
    try {
      await setDefaultCustomerAddress(id);
      setAddresses(await listCustomerAddresses());
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not set default address",
      );
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setBusy(true);
    try {
      await deleteCustomerAddress(deleteId);
      setAddresses(await listCustomerAddresses());
      setDeleteId(null);
      toast.success("Address deleted");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete address",
      );
    } finally {
      setBusy(false);
    }
  }

  if (!authReady || !session || (!loaded && !loadError)) {
    return <AccountCardsSkeleton label="Loading addresses" />;
  }

  if (loadError) {
    return (
      <div>
        <h1 className="font-serif text-2xl text-stone-900">Addresses</h1>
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

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl text-stone-900">Addresses</h1>
          <p className="mt-2 text-sm text-stone-600">
            Saved delivery addresses for faster checkout.
          </p>
        </div>
        <Button type="button" onClick={startNew} disabled={Boolean(editing)} className="gap-1.5">
          <Icon icon={Plus} className="size-4" />
          Add address
        </Button>
      </div>

      {editing ? (
        <div className="mt-8 max-w-lg border border-stone-200 bg-white p-5">
          <h2 className="font-medium text-stone-900">
            {editing === "new" ? "Add address" : "Edit address"}
          </h2>
          <div className="mt-4">
            <AddressForm
              idPrefix="account-address"
              value={form}
              onChange={setForm}
              disabled={busy}
              fieldErrors={fieldErrors}
              submitLabel="Save"
              busy={busy}
              onSubmit={() => void save()}
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            className="mt-3"
            onClick={() => setEditing(null)}
            disabled={busy}
          >
            Cancel
          </Button>
        </div>
      ) : null}

      {addresses.length === 0 && !editing ? (
        <EmptyState
          framed
          className="mt-8"
          icon={MapPin}
          title="No saved addresses"
          description="Add one for faster checkout."
          action={{ label: "Add address", onClick: startNew }}
        />
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={() => startEdit(address)}
              onDelete={() => setDeleteId(address.id)}
              onSetDefault={() => void makeDefault(address.id)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Delete this address?"
        description="You can add it again later if you need it."
        confirmLabel="Delete"
        destructive
        confirming={busy}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
