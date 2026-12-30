import { cn } from "@/lib/cn";
import { formatKobo } from "@/lib/format";

export type StatementRow = {
  label: string;
  kobo: number;
  /** "less" is taken off the lines above it, and "total" is what they come to. */
  as?: "less" | "total";
  note?: string;
};

/** Amounts that add up from top to bottom. */
export function MoneyStatement({ rows }: { rows: StatementRow[] }) {
  return (
    <dl className="mt-3 text-sm">
      {rows.map(({ label, kobo, as, note }) => {
        const shown = as === "less" ? -kobo : kobo;
        return (
          <div
            key={label}
            className={cn(
              "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-2",
              as === "total" && "border-t border-stone-200",
            )}
          >
            <dt className={as === "total" ? "font-medium text-stone-900" : "text-stone-700"}>{label}</dt>
            <dd
              className={cn(
                "tabular-nums",
                as === "total" && "text-base font-medium",
                as !== "less" && kobo < 0 ? "text-red-800" : "text-stone-900",
              )}
            >
              {formatKobo(shown)}
            </dd>
            {note ? <dd className="col-span-2 mt-0.5 text-xs leading-relaxed text-stone-500">{note}</dd> : null}
          </div>
        );
      })}
    </dl>
  );
}
