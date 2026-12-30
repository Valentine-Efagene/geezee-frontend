import type { Metadata } from "next";

export function pageMetadata(
  title: string,
  description?: string,
  extras?: Metadata,
): Metadata {
  return {
    title,
    ...(description ? { description } : {}),
    ...extras,
  };
}

export const privatePageMetadata = (title: string): Metadata => ({
  title,
  robots: { index: false, follow: false },
});
