"use client";

import Image from "next/image";
import { heroMotionUrl } from "@/lib/placeholder-media";

type Props = {
  imageUrl: string;
  alt: string;
};

export function HeroMedia({ imageUrl, alt }: Props) {
  const motion = heroMotionUrl();
  const isGif = motion?.includes(".gif");

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="relative h-full w-full min-h-[78vh]">
        <Image
          src={imageUrl}
          alt={alt}
          fill
          priority
          className="object-cover opacity-80 motion-safe:animate-hero-ken-burns"
          sizes="100vw"
        />
        {motion && !isGif ? (
          <video
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-75 motion-reduce:hidden"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={imageUrl}
            aria-hidden
          >
            <source src={motion} />
          </video>
        ) : null}
        {motion && isGif ? (
          // eslint-disable-next-line @next/next/no-img-element -- GIF loops; next/image does not animate GIFs reliably
          <img
            src={motion}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-75 motion-reduce:hidden"
            aria-hidden
          />
        ) : null}
      </div>
    </div>
  );
}