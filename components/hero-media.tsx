import Image from "next/image";
import { cn } from "@/lib/cn";
import { heroCampaignPoster } from "@/lib/campaign-media";

type Props = {
  imageUrl: string;
  alt: string;
};

export function HeroMedia({ imageUrl, alt }: Props) {
  const src = imageUrl || heroCampaignPoster();

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="relative h-full w-full">
        <Image
          src={src}
          alt={alt}
          fill
          priority
          className={cn("object-cover motion-safe:animate-hero-ken-burns")}
          sizes="100vw"
        />
      </div>
    </div>
  );
}