export type StaticPage = {
  title: string;
  lead: string;
  /** Final copy goes here. Until then the page shows its lead and a contact link. */
  sections: {
    heading?: string;
    body: string;
    link?: { href: string; label: string };
  }[];
};

/** Delivery, returns, privacy and terms live in `lib/policies.ts`. */
export const STATIC_PAGES: Record<string, StaticPage> = {
  cancellations: {
    title: "Cancellations",
    lead: "Cancel any time before we send your order out.",
    sections: [
      {
        heading: "Before you pay",
        // The API holds the 120 minutes: UnpaidOrders.HOLD_MINUTES.
        body: "We hold your pieces for 120 minutes after you last tried to pay. If no payment arrives, the order is cancelled and they go back on sale. You can also pay or cancel sooner from your account, or on the tracking page in the browser you ordered from.",
      },
      {
        heading: "After you pay",
        body: "Open the order from your account, or from the link in your confirmation email, and choose Cancel order. We check each request and email you our answer. If we agree, we refund everything you paid, including delivery, through Paystack. It may take a few business days to reach you.",
      },
      {
        heading: "Once it has been sent out",
        body: "An order that is on its way can no longer be cancelled. You may still be able to return it.",
        link: { href: "/policies/returns", label: "Returns & refunds" },
      },
    ],
  },
  faq: {
    title: "FAQ",
    lead: "Delivery, pickup, returns and cancellations.",
    sections: [
      {
        heading: "How long does delivery take?",
        body: "It depends on your state. You see the expected dates at checkout, in your confirmation email and on the tracking page.",
        link: { href: "/policies/shipping-delivery", label: "Shipping & delivery" },
      },
      {
        heading: "Do you deliver outside Nigeria?",
        body: "No. You can browse prices in other currencies, but we deliver within Nigeria only and you pay in naira.",
      },
      {
        heading: "Can I pick up my order?",
        body: "Yes, when pickup is offered at checkout. It is free, and the address is shown before you pay. We email you when your order is ready to collect.",
      },
      {
        heading: "What is the delivery code?",
        // The rider enters it on their own page: see RiderHandoffService in the API.
        body: "A four-digit code that shows your parcel reached you. It is in the email we send when your order is out for delivery, and on the tracking page. Give it to the rider only once the parcel is in your hands.",
      },
      {
        heading: "How do I track my order?",
        body: "Use the link in your confirmation email, or enter your order number and phone number.",
        link: { href: "/track", label: "Track order" },
      },
      {
        heading: "Can I return a piece?",
        body: "Yes, within 7 days of delivery if it is unused, unaltered and in its original packaging. Contact us before you send anything back.",
        link: { href: "/policies/returns", label: "Returns & refunds" },
      },
      {
        heading: "Can I cancel my order?",
        body: "Yes, until we send it out. Before you pay it is cancelled at once. After you pay we check your request, then refund you if we agree.",
        link: { href: "/cancellations", label: "Cancellations" },
      },
      {
        heading: "What if my payment did not go through?",
        body: "We hold your pieces for 120 minutes. Open the order from your account or the tracking page and choose Pay now.",
      },
      {
        heading: "The piece I want is out of stock. What can I do?",
        body: "Choose the option you want on its page and leave your email. We will write once when it is back.",
      },
    ],
  },
  about: {
    title: "About",
    lead: "Geezee Hairs — premium wigs and lace units from Nigeria.",
    sections: [],
  },
  contact: {
    title: "Contact",
    lead: "Questions before you buy? Reach us directly.",
    sections: [],
  },
};
