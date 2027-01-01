"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { AdminSettingsFormSkeleton } from "@/components/ui/skeleton-layouts";
import { SwitchField } from "@/components/ui/switch-field";
import {
  disconnectClaude,
  fetchClaudeSettings,
  saveClaudeSettings,
  type ClaudeConnection,
  type ClaudeSettings,
} from "@/lib/admin-claude";
import { copyText } from "@/lib/copy-text";
import { formatLagosDate, formatLagosDateTime } from "@/lib/lagos-time";

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "Could not save. Try again.";

export default function AdminClaudePage() {
  const [settings, setSettings] = useState<ClaudeSettings | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [ending, setEnding] = useState<ClaudeConnection | null>(null);

  useEffect(() => {
    let stale = false;
    fetchClaudeSettings()
      .then((loaded) => {
        if (!stale) setSettings(loaded);
      })
      .catch(() => {
        if (!stale) setFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [attempt]);

  async function save(change: Partial<ClaudeSettings>) {
    if (!settings) return;
    setBusy(true);
    try {
      setSettings(
        await saveClaudeSettings({
          enabled: settings.enabled,
          shareContacts: settings.shareContacts,
          ...change,
        }),
      );
      toast.success("Saved");
    } catch (error) {
      toast.error(messageOf(error));
    }
    setBusy(false);
  }

  async function disconnect() {
    if (!ending) return;
    setBusy(true);
    try {
      await disconnectClaude(ending.id);
      setSettings(await fetchClaudeSettings());
      toast.success("Disconnected");
    } catch (error) {
      toast.error(messageOf(error));
    }
    setBusy(false);
    setEnding(null);
  }

  async function copy(url: string) {
    try {
      await copyText(url);
      toast.success("Address copied");
    } catch {
      toast.error("Could not copy. Select the address instead.");
    }
  }

  if (failed) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <h1 className="font-serif text-2xl text-stone-900">Claude</h1>
        <p role="alert" className="text-sm text-red-700">
          These settings did not load.
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );
  }
  if (!settings) return <AdminSettingsFormSkeleton />;

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <header>
        <h1 className="font-serif text-2xl text-stone-900">Claude</h1>
        <p className="mt-2 text-sm text-stone-600">
          Ask Claude about orders, money, stock and customers. It can look, but not change anything.
        </p>
      </header>

      <div className="space-y-3">
        <SwitchField
          label="Let Claude connect"
          checked={settings.enabled}
          disabled={busy}
          onCheckedChange={(enabled) => void save({ enabled })}
        />
        <SwitchField
          label="Share contact details"
          description="Customers' emails, phone numbers and street addresses. Names are always shown."
          checked={settings.shareContacts}
          disabled={busy}
          onCheckedChange={(shareContacts) => void save({ shareContacts })}
        />
      </div>

      {settings.enabled ? (
        <section className="space-y-3 text-sm" aria-labelledby="connect-heading">
          <h2 id="connect-heading" className="font-serif text-xl text-stone-900">
            Connect
          </h2>
          <p className="text-stone-600">
            In Claude, add a custom connector with this address, then approve it here.
          </p>
          <div className="flex flex-wrap gap-2">
            <Input
              readOnly
              aria-label="Connector address"
              className="min-w-0 flex-1 basis-60"
              value={settings.connectorUrl}
              onFocus={(event) => event.target.select()}
            />
            <Button variant="secondary" onClick={() => void copy(settings.connectorUrl)}>
              Copy
            </Button>
          </div>
        </section>
      ) : null}

      <section className="space-y-3 text-sm" aria-labelledby="connected-heading">
        <h2 id="connected-heading" className="font-serif text-xl text-stone-900">
          Connected
        </h2>
        {settings.connections.length === 0 ? (
          <p className="border border-stone-200 bg-white px-4 py-8 text-center text-stone-500">
            Nothing is connected.
          </p>
        ) : (
          <ul className="space-y-3">
            {settings.connections.map((connection) => (
              <li
                key={connection.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-stone-200 bg-white p-4"
              >
                <div className="min-w-0">
                  <p className="font-medium text-stone-900">{connection.clientName}</p>
                  <p className="mt-1 text-stone-600">
                    {connection.lastUsedAt
                      ? `Last used ${formatLagosDateTime(connection.lastUsedAt)}`
                      : "Not used yet"}
                  </p>
                  <p className="text-stone-600">Ends {formatLagosDate(connection.expiresAt)}</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Disconnect ${connection.clientName}, connected ${formatLagosDateTime(connection.connectedAt)}`}
                  onClick={() => setEnding(connection)}
                >
                  Disconnect
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(ending)}
        onOpenChange={(open) => {
          if (!open) setEnding(null);
        }}
        title="Disconnect Claude?"
        description="It stops seeing the shop at once. You can connect it again later."
        confirmLabel="Disconnect"
        cancelLabel="Keep"
        confirming={busy}
        destructive
        onConfirm={disconnect}
      />
    </div>
  );
}
