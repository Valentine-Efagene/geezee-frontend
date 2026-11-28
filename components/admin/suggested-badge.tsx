export function SuggestedBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`ml-2 inline-flex items-center rounded border border-dashed border-stone-400 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-stone-500 ${className}`}
    >
      Suggested
    </span>
  );
}