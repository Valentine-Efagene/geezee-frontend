import { revalidatePath, revalidateTag } from "next/cache";
import { publicApiUrl } from "@/lib/env";

type Body = {
  slug?: string;
  previousSlug?: string;
};

export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) {
    return new Response("Unauthorized", { status: 401 });
  }

  const meRes = await fetch(`${publicApiUrl()}/me`, {
    headers: { Authorization: auth },
    cache: "no-store",
  });
  if (!meRes.ok) {
    return new Response("Unauthorized", { status: 401 });
  }
  const me = (await meRes.json()) as { role?: string };
  if (me.role !== "admin") {
    return new Response("Forbidden", { status: 403 });
  }

  let body: Body = {};
  try {
    body = (await request.json()) as Body;
  } catch {
    body = {};
  }

  // Expire now: with "max" the next visitor would still be served the old price or a deleted product.
  const profile = { expire: 0 };
  revalidateTag("catalog", profile);
  revalidateTag("store-settings", profile);
  const layout = "layout" as const;
  revalidatePath("/", layout);
  revalidatePath("/shop", layout);
  revalidatePath("/contact", layout);
  revalidatePath("/about", layout);
  revalidatePath("/products", layout);

  if (body.slug) {
    revalidateTag(`product-${body.slug}`, profile);
    revalidatePath(`/products/${body.slug}`);
  }
  if (body.previousSlug && body.previousSlug !== body.slug) {
    revalidateTag(`product-${body.previousSlug}`, profile);
    revalidatePath(`/products/${body.previousSlug}`);
  }

  return Response.json({ revalidated: true });
}