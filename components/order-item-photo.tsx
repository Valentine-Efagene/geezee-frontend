import Image from "next/image";

/** Orders from before photos were kept have none. */
export function OrderItemPhoto({ url }: { url?: string | null }) {
  if (!url) return null;
  return (
    <span className="relative block h-16 w-12 shrink-0 overflow-hidden bg-stone-100">
      <Image src={url} alt="" fill className="object-cover" sizes="48px" />
    </span>
  );
}
