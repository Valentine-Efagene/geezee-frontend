import { apiFetch } from "@/lib/api";
import type { ShopContent, TextureTile } from "@/lib/shop-pages";

export const getAdminContent = () =>
  apiFetch<{ content: ShopContent }>("/admin/settings").then((s) => s.content);

/** Without `updatedOn`, the API uses today when the words changed. */
export type ShopPageEdit = {
  slug: string;
  summary: string;
  body: string;
  updatedOn?: string;
};

export const saveContent = (body: {
  pages?: ShopPageEdit[];
  textureTiles?: TextureTile[];
}) =>
  apiFetch<{ content: ShopContent }>("/admin/settings", {
    method: "PATCH",
    body: JSON.stringify(body),
  }).then((s) => s.content);
