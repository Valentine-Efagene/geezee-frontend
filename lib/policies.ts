export type PolicySection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type PolicyDoc = {
  slug: string;
  title: string;
  summary: string;
  updated: string;
  sections: PolicySection[];
};

const UPDATED = "2025-11-29";

export const POLICIES: PolicyDoc[] = [
  {
    slug: "shipping-delivery",
    title: "Shipping & delivery",
    summary:
      "How we deliver across Nigeria, typical timelines, and what happens after you pay.",
    updated: UPDATED,
    sections: [
      {
        title: "Where we deliver",
        paragraphs: [
          "We deliver to addresses across Nigeria. Delivery fees depend on your state and local government area (LGA) and are shown at checkout before you pay.",
        ],
      },
      {
        title: "After you pay",
        paragraphs: [
          "Your order is confirmed when Paystack reports a successful payment. You will receive an email with your order number and a summary of what you bought.",
          "We prepare your order for dispatch. If we need to clarify your address or availability, we will call or email you using the details you provided at checkout.",
        ],
      },
      {
        title: "Typical delivery times",
        paragraphs: [
          "These are estimates after payment is confirmed, not including public holidays or events outside our control:",
        ],
        bullets: [
          "Lagos: about 2–3 business days",
          "Other states: about 3–7 business days",
        ],
      },
      {
        title: "Pickup in Lagos",
        paragraphs: [
          "Local pickup may be available for some orders. If pickup is offered at checkout or confirmed by our team, we will share the location and collection windows by phone or email.",
        ],
      },
      {
        title: "If something goes wrong",
        paragraphs: [
          "If your parcel is delayed, damaged in transit, or does not match what you ordered, contact us as soon as you can with your order number. We will work with you and our courier to resolve it.",
        ],
      },
    ],
  },
  {
    slug: "returns",
    title: "Returns & refunds",
    summary:
      "When you can return a unit, how to start a return, and how refunds work.",
    updated: UPDATED,
    sections: [
      {
        title: "Our approach",
        paragraphs: [
          "We want you to love your piece. Because wigs and lace units are hygiene-sensitive, returns are limited to unused items in resaleable condition.",
        ],
      },
      {
        title: "Eligibility",
        paragraphs: [
          "You may request a return within 7 calendar days of delivery if:",
        ],
        bullets: [
          "The unit is unused, unworn, and unaltered (no cutting, colouring, or installation)",
          "Original packaging, labels, and protective materials are intact",
          "You have proof of purchase (order number or confirmation email)",
        ],
      },
      {
        title: "Items we cannot accept back",
        paragraphs: [
          "For health and hygiene reasons, we cannot accept returns on opened, worn, installed, or customised units, or on items marked final sale.",
        ],
      },
      {
        title: "How to start a return",
        paragraphs: [
          "Message us on WhatsApp or reply to your order confirmation email with your order number and the reason for the return. We will confirm whether the item qualifies and give you instructions for sending it back or arranging a pickup where available.",
          "Do not send items back without our confirmation — unsolicited returns may not be processed.",
        ],
      },
      {
        title: "Refunds",
        paragraphs: [
          "Once we receive and inspect an approved return, we will refund the product price for the returned item(s). Delivery fees are non-refundable unless the mistake was ours (wrong item sent, defective unit we failed to catch, or similar).",
          "Approved refunds are paid to the bank account details you provide. Processing usually takes a few business days after inspection. Original Paystack card charges are not automatically reversed in the app; we process refunds as transfers unless we agree otherwise with you.",
        ],
      },
      {
        title: "Exchanges",
        paragraphs: [
          "If you need a different length, colour, or variant, contact us before returning. Where stock allows, we may offer an exchange instead of a refund.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    summary:
      "What personal data we collect, why we use it, and how we keep it safe.",
    updated: UPDATED,
    sections: [
      {
        title: "Who we are",
        paragraphs: [
          "Geezee Hairs (“we”, “us”) operates this website and processes orders for premium wigs and lace units in Nigeria.",
        ],
      },
      {
        title: "Data we collect",
        paragraphs: ["When you shop or create an account, we may collect:"],
        bullets: [
          "Name, phone number, email address, and delivery address",
          "Order history, items purchased, and delivery choices",
          "Account login credentials (stored securely; we never store your card number)",
          "Messages you send us (email, WhatsApp, or support channels)",
        ],
      },
      {
        title: "Payment data",
        paragraphs: [
          "Card and bank payments are handled by Paystack. Paystack collects and processes payment details according to their own privacy policy. We receive payment status, amounts, and references needed to fulfil your order — not your full card number.",
        ],
      },
      {
        title: "How we use your data",
        paragraphs: [
          "We use your information to take and deliver orders, send confirmations and updates, prevent fraud, improve our shop, and respond when you contact us. We may send service emails about your orders; we do not sell your personal data to third parties for their marketing.",
        ],
      },
      {
        title: "Who we share with",
        paragraphs: [
          "We share only what is needed to run the business:",
        ],
        bullets: [
          "Paystack — payment processing",
          "Courier and logistics partners — delivery to your address",
          "Email and hosting providers — sending order emails and operating the site",
        ],
      },
      {
        title: "Retention and security",
        paragraphs: [
          "We keep order and account records as long as needed for legal, tax, and customer-support purposes. We use industry-standard hosting and encryption in transit (HTTPS) for the website and API.",
        ],
      },
      {
        title: "Your choices",
        paragraphs: [
          "You can ask us what data we hold about you, correct inaccurate details, or request deletion where we are not required to keep records (for example open orders or tax records). Contact us using the details on this site.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of service",
    summary:
      "Rules for using geezee.ng, placing orders, and what to expect from us.",
    updated: UPDATED,
    sections: [
      {
        title: "Agreement",
        paragraphs: [
          "By using this website, creating an account, or placing an order, you agree to these terms. If you do not agree, please do not use the site.",
        ],
      },
      {
        title: "Shopping and prices",
        paragraphs: [
          "Prices are shown in Nigerian Naira (₦) unless we clearly state otherwise. Product photos are representative; minor colour variation between screens and natural light is normal for hair products.",
          "An order is not binding until payment succeeds via Paystack. We may cancel an order if an item is out of stock, if fraud is suspected, or if we cannot verify your contact or address — we will refund any payment taken in those cases.",
        ],
      },
      {
        title: "Availability and descriptions",
        paragraphs: [
          "We aim to keep stock and descriptions accurate. If we discover an error after you pay, we will contact you to offer a corrected price, a substitute, or a full refund.",
        ],
      },
      {
        title: "Delivery and risk",
        paragraphs: [
          "Delivery terms are set out in our Shipping & delivery policy. Risk of loss passes to you when the courier marks the parcel as delivered to your address or when you collect a pickup order.",
        ],
      },
      {
        title: "Returns",
        paragraphs: [
          "Returns and refunds are governed by our Returns & refunds policy, which forms part of these terms.",
        ],
      },
      {
        title: "Accounts",
        paragraphs: [
          "You are responsible for keeping your login details safe. Guest checkout is available; you do not need an account to buy.",
        ],
      },
      {
        title: "Limitation of liability",
        paragraphs: [
          "We are not liable for indirect or consequential losses. Our total liability for any order is limited to the amount you paid for that order, except where Nigerian law does not allow that limitation.",
        ],
      },
      {
        title: "Changes and law",
        paragraphs: [
          "We may update these terms from time to time; the date at the top of this page shows when they last changed. Nigerian law applies. Disputes should first be raised with us so we can try to resolve them informally.",
        ],
      },
    ],
  },
];

export const policyBySlug = new Map(POLICIES.map((p) => [p.slug, p]));

export function getPolicy(slug: string): PolicyDoc | undefined {
  return policyBySlug.get(slug);
}

export function formatPolicyDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}