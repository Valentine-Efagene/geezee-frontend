import {
  patchProductMedia,
  reorderProductMedia,
  uploadProductImage,
  type AdminProductDetail,
} from "@/lib/admin-catalog";
import type { UploadProgressItem } from "./step-photos";

export function imageIdsInOrder(media: AdminProductDetail["media"]) {
  return media.filter((m) => m.kind === "image").map((m) => m.id);
}

export async function uploadImagesWithProgress(
  productId: string,
  productName: string,
  files: FileList,
  sortBase: number,
  onProgress: (items: UploadProgressItem[]) => void,
): Promise<AdminProductDetail> {
  let latest: AdminProductDetail | null = null;
  const queue: UploadProgressItem[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    const id = `${file.name}-${i}`;
    queue.push({ id, name: file.name, percent: 0 });
    onProgress([...queue]);
  }

  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    const id = `${file.name}-${i}`;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error(`${file.name}: only JPG, PNG or WebP files can be uploaded.`);
    }
    if (file.size > 8 * 1024 * 1024) {
      throw new Error(`${file.name}: max size is 8 MB.`);
    }
    latest = await uploadProductImage(productId, file, {
      sortOrder: sortBase + i,
      productName,
      imageIndex: sortBase + i,
      onProgress: (pct) => {
        const next = queue.map((item) =>
          item.id === id ? { ...item, percent: pct } : item,
        );
        onProgress(next);
      },
    });
    const done = queue.map((item) =>
      item.id === id ? { ...item, percent: 100 } : item,
    );
    onProgress(done);
  }

  if (!latest) throw new Error("No files uploaded");
  return latest;
}

export async function moveImage(
  productId: string,
  media: AdminProductDetail["media"],
  mediaId: string,
  direction: "up" | "down",
): Promise<AdminProductDetail | null> {
  const ids = imageIdsInOrder(media);
  const index = ids.indexOf(mediaId);
  if (index < 0) return null;
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= ids.length) return null;
  const next = [...ids];
  [next[index], next[target]] = [next[target]!, next[index]!];
  return reorderProductMedia(productId, next);
}

export async function setCoverImage(
  productId: string,
  media: AdminProductDetail["media"],
  mediaId: string,
): Promise<AdminProductDetail | null> {
  const ids = imageIdsInOrder(media);
  const index = ids.indexOf(mediaId);
  if (index <= 0) return null;
  const next = [...ids];
  const [picked] = next.splice(index, 1);
  next.unshift(picked!);
  return reorderProductMedia(productId, next);
}

export function patchImageAlt(
  productId: string,
  mediaId: string,
  alt: string,
) {
  return patchProductMedia(productId, mediaId, { alt });
}