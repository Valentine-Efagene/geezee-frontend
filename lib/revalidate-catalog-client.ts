import { getSession } from "@/lib/auth";

async function postRevalidate(body: Record<string, unknown>) {
  const session = getSession();
  if (!session?.accessToken) return;
  try {
    await fetch("/api/revalidate-catalog", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify(body),
    });
  } catch {
    // Storefront may stay stale until ISR window; admin save still succeeded.
  }
}

export async function revalidateStorefrontCatalog(options?: {
  slug?: string;
  previousSlug?: string;
}) {
  await postRevalidate({
    slug: options?.slug,
    previousSlug: options?.previousSlug,
  });
}

export async function revalidateStorefrontSettings() {
  await postRevalidate({ settings: true });
}