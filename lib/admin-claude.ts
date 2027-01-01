import { apiFetch } from "@/lib/api";

export type ClaudeConnection = {
  id: string;
  /** "Claude", or "Claude Code on this computer". */
  clientName: string;
  connectedAt: string;
  lastUsedAt: string | null;
  expiresAt: string;
};

export type ClaudeSettings = {
  enabled: boolean;
  /** Lets Claude see customers' emails, phone numbers and street addresses. */
  shareContacts: boolean;
  /** What to paste into Claude. */
  connectorUrl: string;
  connections: ClaudeConnection[];
};

const BASE = "/admin/claude";

export const fetchClaudeSettings = () => apiFetch<ClaudeSettings>(BASE);

export const saveClaudeSettings = (
  settings: Pick<ClaudeSettings, "enabled" | "shareContacts">,
) => apiFetch<ClaudeSettings>(BASE, { method: "PUT", body: JSON.stringify(settings) });

export const disconnectClaude = (id: string) =>
  apiFetch<void>(`${BASE}/connections/${encodeURIComponent(id)}`, { method: "DELETE" });

export const fetchClaudeRequest = (id: string) =>
  apiFetch<{ clientName: string; shareContacts: boolean }>(
    `${BASE}/requests/${encodeURIComponent(id)}`,
  );

/** The address to send the browser to, which finishes signing Claude in. */
export const answerClaudeRequest = (id: string, approve: boolean) =>
  apiFetch<{ redirectUrl: string }>(
    `${BASE}/requests/${encodeURIComponent(id)}/decision`,
    { method: "POST", body: JSON.stringify({ approve }) },
  );
