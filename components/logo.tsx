import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

const LOGO_WIDTH = 583;
const LOGO_HEIGHT = 352;

type LogoProps = {
  /** Rendered logo height in px (width scales from asset aspect ratio). */
  height?: number;
  className?: string;
  /** Light mark for dark hero overlays. */
  inverted?: boolean;
  /** When set, wraps the mark in a home link. Pass `null` for image only. */
  href?: string | null;
  priority?: boolean;
  /** Fires when the home link is clicked (e.g. close search overlay). */
  onNavigate?: () => void;
};

export function Logo({
  height = 36,
  className,
  inverted = false,
  href = "/",
  priority = false,
  onNavigate,
}: LogoProps) {
  const width = Math.round((LOGO_WIDTH / LOGO_HEIGHT) * height);
  const image = (
    <Image
      src="/logo.png"
      alt="Geezee"
      width={width}
      height={height}
      className={cn(className, inverted && "brightness-0 invert")}
      priority={priority}
    />
  );

  if (href === null) {
    return image;
  }

  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
      aria-label="Geezee Hairs home"
      onClick={onNavigate}
    >
      {image}
    </Link>
  );
}