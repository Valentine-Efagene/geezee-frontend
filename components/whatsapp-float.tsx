const WHATSAPP_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_URL ??
  "https://wa.me/2340000000000?text=Hi%20Geezee%2C%20I%20have%20a%20question%20before%20I%20buy";

export function WhatsAppFloat() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-4 z-50 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-800 shadow-lg hover:bg-stone-50"
    >
      Questions? WhatsApp
    </a>
  );
}