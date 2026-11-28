import { apiFetch } from "./api";

export type AdminProductListItem = {
  id: string;
  slug: string;
  name: string;
  texture: string;
  colour: string;
  laceType: string;
  isNewSeason: boolean;
  isPublished: boolean;
  imageUrl: string | null;
  priceKobo: number;
  stockTotal: number;
};

export type AdminProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  careGuide: string | null;
  deliveryInfo: string | null;
  texture: string;
  colour: string;
  laceType: string;
  isNewSeason: boolean;
  isPublished: boolean;
  featuredSortOrder: number | null;
  media: { id: string; url: string; alt: string | null; kind: string }[];
  variants: {
    id: string;
    sku: string;
    label: string;
    length: string | null;
    density: string | null;
    priceKobo: number;
    stock: number;
    isDefault: boolean;
  }[];
  collectionSlugs: string[];
};

export type CreateProductInput = {
  slug: string;
  name: string;
  description?: string;
  careGuide?: string;
  deliveryInfo?: string;
  texture: "straight" | "wavy" | "curly";
  colour: string;
  laceType: "13x4" | "13x6" | "4x4" | "5x5" | "none";
  isNewSeason?: boolean;
  isPublished?: boolean;
  collectionSlugs?: string[];
  variants: {
    sku: string;
    label: string;
    length?: string;
    density?: string;
    priceKobo: number;
    stock?: number;
    isDefault?: boolean;
  }[];
};

export function listAdminProducts() {
  return apiFetch<AdminProductListItem[]>("/admin/products");
}

export function getAdminProduct(id: string) {
  return apiFetch<AdminProductDetail>(`/admin/products/${id}`);
}

export function createAdminProduct(body: CreateProductInput) {
  return apiFetch<AdminProductDetail>("/admin/products", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateAdminProduct(
  id: string,
  body: Partial<CreateProductInput>,
) {
  return apiFetch<AdminProductDetail>(`/admin/products/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function deleteAdminProduct(id: string) {
  return apiFetch<void>(`/admin/products/${id}`, { method: "DELETE" });
}

export type AdminCollection = {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
};

export function listAdminCollections() {
  return apiFetch<AdminCollection[]>("/admin/collections");
}

export type UploadUrlResponse = {
  uploadUrl: string;
  key: string;
  publicUrl: string;
  expiresIn: number;
};

export function requestMediaUploadUrl(filename: string, contentType: string) {
  return apiFetch<UploadUrlResponse>("/admin/media/upload-url", {
    method: "POST",
    body: JSON.stringify({ filename, contentType }),
  });
}

export function deleteProductMedia(productId: string, mediaId: string) {
  return apiFetch<AdminProductDetail>(
    `/admin/products/${productId}/media/${mediaId}`,
    { method: "DELETE" },
  );
}

export async function uploadProductImage(
  productId: string,
  file: File,
  options?: { alt?: string; sortOrder?: number },
): Promise<AdminProductDetail> {
  const contentType = file.type as "image/jpeg" | "image/png" | "image/webp";
  if (
    contentType !== "image/jpeg" &&
    contentType !== "image/png" &&
    contentType !== "image/webp"
  ) {
    throw new Error("Use JPEG, PNG, or WebP");
  }
  const { uploadUrl, publicUrl } = await requestMediaUploadUrl(
    file.name,
    contentType,
  );
  const put = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": contentType },
  });
  if (!put.ok) {
    throw new Error(`Upload failed (${put.status})`);
  }
  return apiFetch<AdminProductDetail>(`/admin/products/${productId}/media`, {
    method: "POST",
    body: JSON.stringify({
      url: publicUrl,
      alt: options?.alt ?? file.name,
      kind: "image",
      sortOrder: options?.sortOrder ?? 0,
    }),
  });
}

export function formatLaceLabel(laceType: string): string | null {
  if (laceType === "none") return null;
  return `${laceType} lace`;
}

export function formatTextureLabel(texture: string): string {
  return texture.charAt(0).toUpperCase() + texture.slice(1);
}