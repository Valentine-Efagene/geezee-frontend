"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonClassName } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { copyText } from "@/lib/copy-text";
import {
  newRiderLink,
  revokeRiderLink,
  riderHandoffWhatsAppUrl,
  type RiderLink,
  type Tracking,
} from "@/lib/delivery";
import { formatLagosDateTime } from "@/lib/lagos-time";

function linkState(link: RiderLink | null) {
  if (!link) return "No active link.";
  if (link.confirmedAt)
    return `The rider confirmed the delivery on ${formatLagosDateTime(link.confirmedAt)}.`;
  if (link.locked) return "Locked after too many wrong codes. Make a new link.";
  return link.openedAt
    ? `Opened on ${formatLagosDateTime(link.openedAt)}.`
    : "Not opened yet.";
}

/** The rider's link: whether it was opened, and how to replace or end it. */
export function RiderLinkPanel({
  orderId,
  link,
  url,
  phone,
  onChanged,
}: {
  orderId: string;
  link: RiderLink | null;
  /** Only known right after the link was made. */
  url: string | null;
  phone: string;
  onChanged: (changed: {
    delivery: Tracking;
    riderHandoffUrl: string | null;
  }) => void;
}) {
  const [asking, setAsking] = useState<"new" | "revoke" | null>(null);
  const [saving, setSaving] = useState(false);
  const whatsApp = url ? riderHandoffWhatsAppUrl(phone, url) : null;

  async function change(action: "new" | "revoke") {
    setSaving(true);
    try {
      onChanged(
        await (action === "new" ? newRiderLink(orderId) : revokeRiderLink(orderId)),
      );
      setAsking(null);
      toast.success(
        action === "new" ? "New link ready. Send it to the rider." : "Link revoked",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 rounded-none border border-dashed border-stone-300 bg-stone-50 p-4">
      <h3 className="text-xs font-medium uppercase tracking-wide text-stone-600">
        Rider link
      </h3>
      <p className="mt-1 text-stone-700" role="status">
        {linkState(link)}
      </p>
      {url ? (
        <>
          <p className="mt-2 text-stone-700">
            Send this to the rider now. It is not shown again. The rider opens
            it and enters the customer&apos;s delivery code.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              readOnly
              aria-label="Rider confirmation link"
              value={url}
              className="font-mono text-xs"
              onFocus={(e) => e.target.select()}
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                copyText(url).then(
                  () => toast.success("Link copied"),
                  () => toast.error("Could not copy. Select the link instead."),
                )
              }
            >
              Copy link
            </Button>
            {whatsApp ? (
              <a
                className={buttonClassName({ size: "sm", variant: "secondary" })}
                href={whatsApp}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open WhatsApp
              </a>
            ) : null}
          </div>
        </>
      ) : null}
      {link?.confirmedAt ? null : (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={saving}
            onClick={() => (link ? setAsking("new") : void change("new"))}
          >
            New link
          </Button>
          {link ? (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={saving}
              onClick={() => setAsking("revoke")}
            >
              Revoke link
            </Button>
          ) : null}
        </div>
      )}
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => {
          if (!open) setAsking(null);
        }}
        title={asking === "revoke" ? "Revoke this link?" : "Make a new link?"}
        description={
          asking === "revoke"
            ? "The rider can no longer open it or confirm the delivery."
            : "The old link stops working at once. The customer's code stays the same."
        }
        confirmLabel={asking === "revoke" ? "Revoke link" : "Make new link"}
        confirming={saving}
        destructive={asking === "revoke"}
        onConfirm={() => (asking ? change(asking) : undefined)}
      />
    </div>
  );
}
