import { getSession } from "@/lib/auth";

export async function revalidateStorefrontCatalog(options?: {
  slug?: string;
  previousSlug?: string;
}) {
  const session = getSession();
  if (!session?.accessToken) return;
  try {
    await fetch("/api/revalidate-catalog", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({
        slug: options?.slug,
        previousSlug: options?.previousSlug,
      }),
    });
  } catch {
    // Storefront may stay stale until ISR window; admin save still succeeded.
  }
}