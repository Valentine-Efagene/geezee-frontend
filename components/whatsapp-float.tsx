import { whatsappSupportUrl } from "@/lib/contact";

export function WhatsAppFloat() {
  return (
    <a
      href={whatsappSupportUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-4 z-50 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-800 shadow-lg hover:bg-stone-50"
    >
      Questions? WhatsApp
    </a>
  );
}