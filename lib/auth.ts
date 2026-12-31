"use client";

const TOKEN_KEY = "geezee_auth";
const REFRESH_SKEW_MS = 60_000;

import { fetchWithResumeRetry } from "@/lib/api-resilience";
import { deviceId } from "@/lib/device-id";
import { publicApiUrl } from "@/lib/env";

const apiBase = publicApiUrl();

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  email: string;
  name?: string;
  expiresAt: number;
  isAdmin: boolean;
  role: "admin" | "user";
}

export type TokenResponse = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    name: string | null;
    role: "admin" | "user";
  };
};

function isBrowser() {
  return typeof window !== "undefined";
}

let snapshot: AuthSession | null = null;
let snapshotRaw: string | null = null;
const sessionListeners = new Set<() => void>();

function readRaw(): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function syncSnapshotFromStorage() {
  const raw = readRaw();
  if (raw === snapshotRaw) return;
  snapshotRaw = raw;
  if (!raw) {
    snapshot = null;
    return;
  }
  try {
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed.role && parsed.isAdmin !== undefined) {
      parsed.role = parsed.isAdmin ? "admin" : "user";
    }
    snapshot = parsed;
  } catch {
    snapshot = null;
    snapshotRaw = null;
  }
}

export function getSession(): AuthSession | null {
  syncSnapshotFromStorage();
  return snapshot;
}

export function saveSession(session: AuthSession) {
  if (!isBrowser()) return;
  const raw = JSON.stringify(session);
  localStorage.setItem(TOKEN_KEY, raw);
  snapshotRaw = raw;
  snapshot = session;
  notifySessionListeners();
}

export function clearSession() {
  if (!isBrowser()) return;
  localStorage.removeItem(TOKEN_KEY);
  snapshotRaw = null;
  snapshot = null;
  notifySessionListeners();
}

export function forceLogout(
  reason:
    | "session_expired"
    | "signed_out_everywhere"
    | "password_changed"
    | "account_deleted" = "session_expired",
) {
  clearSession();
  if (!isBrowser()) return;

  const path = window.location.pathname;
  if (path.startsWith("/login") || path.startsWith("/signup")) return;

  const params = new URLSearchParams({ reason });
  window.location.replace(`/login?${params.toString()}`);
}

export function subscribeSession(listener: () => void) {
  // Signing in or out in one tab applies to the others. A null key means all storage was cleared.
  const onStorage = (event: StorageEvent) => {
    if (event.key === TOKEN_KEY || event.key === null) listener();
  };
  sessionListeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    sessionListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function notifySessionListeners() {
  sessionListeners.forEach((l) => l());
}

export class UserNotConfirmedError extends Error {
  readonly email: string;

  constructor(email: string, message?: string) {
    super(
      message ??
        "Your email is not confirmed yet. Enter the code we sent you, or resend a new code.",
    );
    this.name = "UserNotConfirmedError";
    this.email = email;
  }
}

export class AuthApiError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "AuthApiError";
    this.code = code;
  }
}

/** The password was right, and the account also needs a code. */
/** What to show under a new password that the API turned away, or null for any other error. */
export const newPasswordError = (error: unknown) =>
  error instanceof AuthApiError && error.code === "PASSWORD_BREACHED"
    ? error.message
    : null;

export class SecondStepNeededError extends Error {
  readonly challenge: string;

  constructor(challenge: string) {
    super("Enter the code from your authenticator app");
    this.name = "SecondStepNeededError";
    this.challenge = challenge;
  }
}

async function parseApiError(res: Response): Promise<Error> {
  try {
    const data = (await res.json()) as {
      message?: string | string[];
      code?: string;
    };
    const message = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message || res.statusText;
    if (data.code === "EMAIL_NOT_VERIFIED") {
      return new UserNotConfirmedError("", message);
    }
    return new AuthApiError(message, data.code);
  } catch {
    return new Error(res.statusText || "Request failed");
  }
}

function sessionFromTokens(tokens: TokenResponse): AuthSession {
  const isAdmin = tokens.user.role === "admin";
  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    email: tokens.user.email,
    name: tokens.user.name ?? undefined,
    expiresAt: Date.now() + tokens.expiresIn * 1000,
    isAdmin,
    role: tokens.user.role,
  };
}

/** Starts using a new session the API gave this browser. */
export function acceptTokens(
  tokens: TokenResponse | { challenge: string },
): AuthSession {
  if ("challenge" in tokens) throw new SecondStepNeededError(tokens.challenge);
  const session = sessionFromTokens(tokens);
  saveSession(session);
  return session;
}

async function authPost<T>(
  path: string,
  body: Record<string, string | undefined>,
  options?: { safeToRepeat?: boolean },
): Promise<T> {
  const res = await fetchWithResumeRetry(
    `${apiBase}${path}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    options,
  );
  if (!res.ok) throw await parseApiError(res);
  return res.json() as Promise<T>;
}

function isTokenFresh(session: AuthSession) {
  return session.expiresAt - REFRESH_SKEW_MS > Date.now();
}

/** One tab renews at a time: a refresh token works once, and using it twice ends the session. */
function withRefreshLock<T>(run: () => Promise<T>): Promise<T> {
  if (!navigator.locks) return run();
  return navigator.locks.request("geezee_auth_refresh", run) as Promise<T>;
}

let refreshInFlight: Promise<AuthSession | null> | null = null;

export async function refreshSession(options?: {
  redirectOnFailure?: boolean;
}): Promise<AuthSession | null> {
  const redirectOnFailure = options?.redirectOnFailure !== false;

  if (refreshInFlight) return refreshInFlight;

  const stale = getSession();

  refreshInFlight = withRefreshLock(async () => {
    const fail = (): null => {
      if (redirectOnFailure) forceLogout("session_expired");
      else clearSession();
      return null;
    };

    const current = getSession();
    if (!current?.refreshToken) return fail();
    // Another tab renewed it while this one waited.
    if (current.refreshToken !== stale?.refreshToken && isTokenFresh(current)) {
      return current;
    }

    const res = await fetch(`${apiBase}/auth/token/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: current.refreshToken }),
    }).catch(() => null);
    // Being offline, or a server fault, says nothing about the session, so keep it.
    if (!res || res.status >= 500 || res.status === 429) {
      throw new Error(
        "Could not reach Geezee. Check your connection and try again.",
      );
    }
    if (!res.ok) return fail();

    const next = sessionFromTokens((await res.json()) as TokenResponse);
    saveSession(next);
    return next;
  }).finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
}

export async function ensureFreshSession(): Promise<AuthSession | null> {
  const current = getSession();
  if (!current?.accessToken) return null;

  if (isTokenFresh(current)) {
    return current;
  }

  if (!current.refreshToken) {
    forceLogout("session_expired");
    return null;
  }

  return refreshSession();
}

export async function signUp(input: {
  email: string;
  phone: string;
  password: string;
  givenName: string;
  familyName: string;
}) {
  const res = await fetchWithResumeRetry(`${apiBase}/auth/sign-up`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, deviceId: deviceId() }),
  });
  if (!res.ok) throw await parseApiError(res);

  const data = (await res.json()) as {
    needsConfirmation: boolean;
    tokens?: TokenResponse;
  };

  if (data.tokens) {
    saveSession(sessionFromTokens(data.tokens));
  }

  return { needsConfirmation: Boolean(data.needsConfirmation) };
}

export async function confirmSignUp(email: string, code: string) {
  const tokens = await authPost<TokenResponse>("/auth/confirm-email", {
    email,
    code,
    deviceId: deviceId(),
  });
  return acceptTokens(tokens);
}

/** The second half of signing in. */
export async function finishSignIn(challenge: string, code: string) {
  return acceptTokens(
    await authPost<TokenResponse>("/auth/token/second-factor", {
      challenge,
      code,
      deviceId: deviceId(),
    }),
  );
}

export async function signInWithGoogle(credential: string) {
  return acceptTokens(
    await authPost<TokenResponse>("/auth/google", {
      credential,
      deviceId: deviceId(),
    }),
  );
}

export async function resendConfirmationCode(email: string) {
  await authPost("/auth/resend-confirmation", { email });
}

export async function signIn(email: string, password: string) {
  try {
    const tokens = await authPost<TokenResponse>(
      "/auth/token",
      { email, password, deviceId: deviceId() },
      { safeToRepeat: true },
    );
    return acceptTokens(tokens);
  } catch (err) {
    if (err instanceof UserNotConfirmedError) {
      throw new UserNotConfirmedError(email, err.message);
    }
    throw err;
  }
}

export async function signOut() {
  const session = getSession();
  if (session?.refreshToken) {
    try {
      await fetchWithResumeRetry(`${apiBase}/auth/token/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      });
    } catch {
      /* non-fatal */
    }
  }
  clearSession();
}

export async function forgotPassword(email: string) {
  await authPost("/auth/forgot-password", { email });
}

export async function confirmForgotPassword(
  email: string,
  code: string,
  newPassword: string,
) {
  await authPost("/auth/reset-password", {
    email,
    code,
    password: newPassword,
  });
}

export async function changePassword(
  previousPassword: string,
  proposedPassword: string,
) {
  const session = await ensureFreshSession();
  if (!session?.accessToken) {
    throw new Error("Sign in required");
  }

  const res = await fetchWithResumeRetry(`${apiBase}/auth/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.accessToken}`,
    },
    body: JSON.stringify({
      previousPassword,
      proposedPassword,
    }),
  });
  if (!res.ok) throw await parseApiError(res);

  // Changing the password ends every session, and this browser gets a new one.
  const { tokens } = (await res.json()) as { tokens?: TokenResponse };
  if (tokens) acceptTokens(tokens);
  else forceLogout("password_changed");
}
