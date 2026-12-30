"use client";

import { ContentLoader } from "@/components/admin/content-loader";
import { TextureTilesForm } from "@/components/admin/texture-tiles-form";

export default function AdminTexturesPage() {
  return (
    <ContentLoader
      title="Texture tiles"
      intro="Shown on the home page under “Shop by texture”. A texture with no products is hidden."
    >
      {(content) => <TextureTilesForm initial={content.textureTiles} />}
    </ContentLoader>
  );
}
