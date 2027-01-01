import type { AuthSession } from "@/lib/auth";

/** Where to send the user immediately after a successful sign-in. */
export function postSignInPath(
  session: Pick<AuthSession, "role">,
  from?: string | null,
): string {
  const safeFrom =
    from && from.startsWith("/") && !from.startsWith("//") ? from : null;

  if (session.role === "admin") {
    if (safeFrom?.startsWith("/admin")) return safeFrom;
    if (safeFrom?.startsWith("/settings")) return safeFrom;
    if (safeFrom?.startsWith("/connect/")) return safeFrom;
    return "/admin";
  }

  if (safeFrom?.startsWith("/admin")) return "/dashboard";
  if (safeFrom) return safeFrom;
  return "/dashboard";
}