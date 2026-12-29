// 16px on phones: iPhones zoom the page in on anything smaller, and stay zoomed.
const controlBase =
  "border border-stone-200 bg-white text-base md:text-sm text-stone-900 transition-[border-color,box-shadow] placeholder:text-stone-500 focus:border-stone-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f5] disabled:cursor-not-allowed disabled:opacity-50";

/** Shared chrome for text inputs and similar controls (sharp / flat). */
export const controlClassName = `${controlBase} rounded-none`;

/** Sharp boxed fields (rare — prefer `line` on auth). */
export const authControlClassName = `${controlBase} rounded-none`;

/** Underline fields for sign-in, sign-up, and account forms. */
export const lineControlClassName =
  "rounded-none border-0 border-b border-stone-300 bg-transparent text-base md:text-sm text-stone-900 shadow-none transition-[border-color] placeholder:text-stone-500 focus:border-stone-900 focus:outline-none focus-visible:border-stone-900 focus-visible:ring-0 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50";