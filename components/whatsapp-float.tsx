import Link from "next/link";
import { getWhatsappSupportUrl } from "@/lib/store-settings";

export async function WhatsAppFloat() {
  const href = await getWhatsappSupportUrl();
  if (!href) return null;

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-20 right-4 z-40 rounded-none border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-800 shadow-sm hover:bg-stone-50 lg:bottom-6"
    >
      Questions? WhatsApp
    </Link>
  );
}