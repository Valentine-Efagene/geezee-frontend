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
