"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import {
  addressDisplayName,
  type CustomerAddress,
} from "@/lib/customer-shape";
import { formatNgPhoneDisplay } from "@/lib/phone";
import { cn } from "@/lib/cn";

type Props = {
  address: CustomerAddress;
  selected?: boolean;
  onSelect?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onSetDefault?: () => void;
};

export function AddressCard({
  address,
  selected,
  onSelect,
  onEdit,
  onDelete,
  onSetDefault,
}: Props) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium text-stone-900">
          {addressDisplayName(address) || "Saved address"}
        </p>
        {address.isDefault ? (
          <span className="shrink-0 bg-stone-900 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
            Default
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-sm text-stone-600">
        {formatNgPhoneDisplay(address.phone)}
      </p>
      <p className="mt-2 text-sm text-stone-700">
        {address.street}
        {address.landmark ? `, ${address.landmark}` : ""}
        <br />
        {address.city}, {address.state}
      </p>
    </>
  );

  return (
    <article
      className={cn(
        "border bg-white p-4 text-left",
        selected
          ? "border-stone-900 shadow-sm"
          : "border-stone-200",
      )}
    >
      {onSelect ? (
        <button
          type="button"
          className="w-full text-left"
          onClick={onSelect}
          aria-pressed={selected}
        >
          {body}
        </button>
      ) : (
        body
      )}
      {onEdit || onDelete || onSetDefault ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {onEdit ? (
            <Button type="button" variant="secondary" size="sm" className="gap-1.5" onClick={onEdit}>
              <Icon icon={Pencil} className="size-3.5" />
              Edit
            </Button>
          ) : null}
          {onSetDefault && !address.isDefault ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onSetDefault}
            >
              Set as default
            </Button>
          ) : null}
          {onDelete ? (
            <Button type="button" variant="ghost" size="sm" className="gap-1.5" onClick={onDelete}>
              <Icon icon={Trash2} className="size-3.5" />
              Delete
            </Button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
