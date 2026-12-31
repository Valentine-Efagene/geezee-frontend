import { apiFetch } from "@/lib/api";
import { acceptTokens, type TokenResponse } from "@/lib/auth";

export type AccountSecurity = {
  hasPassword: boolean;
  googleLinked: boolean;
  secondFactorOn: boolean;
  /** The shop owner has to keep it on. */
  secondFactorRequired: boolean;
  recoveryCodesLeft: number;
};

/** What proves it is them. The code is needed once two-step sign-in is on. */
export type Proof = { password: string; code?: string };

const post = <T>(path: string, body?: object) =>
  apiFetch<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined });

export const fetchAccountSecurity = () => apiFetch<AccountSecurity>("/me/security");

export const setUpSecondFactor = (password: string) =>
  post<{ secret: string; otpauthUrl: string }>("/me/second-factor/setup", { password });

/** Gives the recovery codes. Other browsers are signed out, and this one gets a new session. */
export async function enableSecondFactor(code: string): Promise<string[]> {
  const result = await post<{ recoveryCodes: string[]; tokens: TokenResponse }>(
    "/me/second-factor/enable",
    { code },
  );
  acceptTokens(result.tokens);
  return result.recoveryCodes;
}

export const disableSecondFactor = (proof: Proof) => post<void>("/me/second-factor/disable", proof);

export const newRecoveryCodes = async (proof: Proof) =>
  (await post<{ recoveryCodes: string[] }>("/me/second-factor/recovery-codes", proof)).recoveryCodes;

export const signOutEverywhere = () => post<void>("/me/sign-out-everywhere");

export const requestEmailChange = (email: string, proof: Proof) =>
  post<{ ok: boolean }>("/me/email", { email, ...proof });

export async function confirmEmailChange(code: string) {
  acceptTokens(await post<TokenResponse>("/me/email/confirm", { code }));
}

export const exportAccount = () => apiFetch<object>("/me/export");

export const deleteAccount = (proof: Proof) => post<void>("/me/delete", proof);
