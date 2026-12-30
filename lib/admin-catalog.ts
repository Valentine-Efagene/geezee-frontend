import { apiFetch, publicApiFetch } from "./api";
import type { ProductStatus } from "@/lib/product-status";

export type AdminProductListItem = {
  id: string;
  slug: string;
  name: string;
  texture: string;
  colour: string;
  laceType: string;
  isNewSeason: boolean;
  isPublished: boolean;
  status: ProductStatus;
  imageUrl: string | null;
  priceKobo: number;
  stockTotal: number;
  waitlistCount: number;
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
  status: ProductStatus;
  featuredSortOrder: number | null;
  waitlistCount: number;
  canNotifyWaitlist: boolean;
  media: { id: string; url: string; alt: string | null; kind: string; colour: string | null }[];
  variants: {
    id: string;
    sku: string;
    label: string;
    length: string | null;
    density: string | null;
    priceKobo: number;
    stock: number;
    isDefault: boolean;
    colour: string;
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
  /** @deprecated Prefer `status`. */
  isPublished?: boolean;
  status?: ProductStatus;
  collectionSlugs?: string[];
  variants: {
    id?: string;
    sku: string;
    label: string;
    length?: string;
    density?: string;
    priceKobo: number;
    stock?: number;
    expectedStock?: number;
    isDefault?: boolean;
    colour?: string;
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

/** Slug + name for pickers; falls back to public catalog when admin list fails. */
export async function listCollectionOptions(): Promise<
  { slug: string; name: string }[]
> {
  try {
    const rows = await listAdminCollections();
    return rows.map((c) => ({ slug: c.slug, name: c.name }));
  } catch {
    const rows = await publicApiFetch<{ slug: string; name: string }[]>(
      "/collections",
    );
    return rows.map((c) => ({ slug: c.slug, name: c.name }));
  }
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

export function patchProductMedia(
  productId: string,
  mediaId: string,
  body: { alt?: string; sortOrder?: number; colour?: string | null },
) {
  return apiFetch<AdminProductDetail>(
    `/admin/products/${productId}/media/${mediaId}`,
    { method: "PATCH", body: JSON.stringify(body) },
  );
}

export function reorderProductMedia(productId: string, mediaIds: string[]) {
  return apiFetch<AdminProductDetail>(
    `/admin/products/${productId}/media/order`,
    { method: "PUT", body: JSON.stringify({ mediaIds }) },
  );
}

function uploadFileWithProgress(
  url: string,
  file: File,
  contentType: string,
  onProgress?: (pct: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    if (onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Upload failed"));
    xhr.send(file);
  });
}

/** Puts a picture in the shop's storage and gives its address. */
export async function uploadPicture(file: File): Promise<string> {
  const { uploadUrl, publicUrl } = await requestMediaUploadUrl(file.name, file.type);
  await uploadFileWithProgress(uploadUrl, file, file.type);
  return publicUrl;
}

/** A photo or a video. */
export async function uploadProductMedia(
  productId: string,
  file: File,
  options?: {
    alt?: string;
    sortOrder?: number;
    productName?: string;
    imageIndex?: number;
    onProgress?: (pct: number) => void;
  },
): Promise<AdminProductDetail> {
  const contentType = file.type;
  const video = contentType.startsWith("video/");
  const { uploadUrl, publicUrl } = await requestMediaUploadUrl(
    file.name,
    contentType,
  );
  await uploadFileWithProgress(
    uploadUrl,
    file,
    contentType,
    options?.onProgress,
  );
  const defaultAlt = video
    ? `Video of ${options?.productName || "this piece"}`
    : options?.productName && options.imageIndex != null
      ? `${options.productName} — photo ${options.imageIndex + 1}`
      : options?.productName
        ? options.productName
        : file.name;
  return apiFetch<AdminProductDetail>(`/admin/products/${productId}/media`, {
    method: "POST",
    body: JSON.stringify({
      url: publicUrl,
      alt: options?.alt ?? defaultAlt,
      kind: video ? "video" : "image",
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