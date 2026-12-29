/** First thing the Tab key reaches, so keyboard users can pass the menu. Hidden until then. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-stone-900 focus:px-4 focus:py-3 focus:text-sm focus:text-white"
    >
      Skip to main content
    </a>
  );
}
