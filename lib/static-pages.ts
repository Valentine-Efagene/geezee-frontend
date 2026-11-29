export type StaticPage = {
  title: string;
  lead: string;
  sections: { heading?: string; body: string }[];
};

const TODO =
  "TODO — Replace this placeholder copy with your final policy text before launch.";

export const STATIC_PAGES: Record<string, StaticPage> = {
  shipping: {
    title: "Shipping",
    lead: "How we deliver across Nigeria.",
    sections: [{ body: TODO }],
  },
  returns: {
    title: "Returns",
    lead: "Returns and refunds for eligible orders.",
    sections: [{ body: TODO }],
  },
  exchanges: {
    title: "Exchanges",
    lead: "Swap your unit for another length or style where eligible.",
    sections: [{ body: TODO }],
  },
  cancellations: {
    title: "Cancellations",
    lead: "Cancel before dispatch or while payment is still pending.",
    sections: [{ body: TODO }],
  },
  privacy: {
    title: "Privacy",
    lead: "How we use your data.",
    sections: [{ body: TODO }],
  },
  terms: {
    title: "Terms",
    lead: "Terms of use for Geezee Hairs.",
    sections: [{ body: TODO }],
  },
  about: {
    title: "About",
    lead: "Geezee Hairs — premium wigs and lace units from Nigeria.",
    sections: [{ body: TODO }],
  },
  contact: {
    title: "Contact",
    lead: "Questions before you buy? Reach us directly.",
    sections: [{ body: TODO }],
  },
};