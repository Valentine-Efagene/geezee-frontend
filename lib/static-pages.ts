export type StaticPage = {
  title: string;
  lead: string;
  /** Final copy goes here. Until then the page shows its lead and a contact link. */
  sections: { heading?: string; body: string }[];
};

/** Delivery, returns, privacy and terms live in `lib/policies.ts`. */
export const STATIC_PAGES: Record<string, StaticPage> = {
  cancellations: {
    title: "Cancellations",
    lead: "Cancel before dispatch or while payment is still pending.",
    sections: [],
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
