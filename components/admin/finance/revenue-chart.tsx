import type { DailyRevenue } from "@/lib/admin-finance";
import { cn } from "@/lib/cn";
import { formatKobo, formatShortKobo } from "@/lib/format";
import { parseLagosDateInput } from "@/lib/lagos-time";

const HEIGHT = 96;

/** One bar a day. A day that refunded more than it collected hangs below the line. */
export function RevenueChart({ days }: { days: DailyRevenue[] }) {
  const net = days.map((d) => d.netRevenueKobo);
  const top = Math.max(...net, 0);
  const bottom = Math.max(...net.map((kobo) => -kobo), 0);
  const scale = HEIGHT / (top + bottom || 1);
  const barHeight = (kobo: number) => (kobo ? Math.max(3, Math.round(Math.abs(kobo) * scale)) : 0);
  const above = Math.max(...net.map((kobo) => (kobo > 0 ? barHeight(kobo) : 0)), 0);
  const below = Math.max(...net.map((kobo) => (kobo < 0 ? barHeight(kobo) : 0)), 0);

  return (
    <ul className="mt-6 flex justify-between">
      {days.map(({ day, collectedKobo, refundsKobo, netRevenueKobo }) => (
        <li
          key={day}
          className="flex min-w-0 flex-1 flex-col items-center"
          title={`${formatKobo(collectedKobo)} collected, ${formatKobo(refundsKobo)} refunded`}
        >
          <span aria-hidden className="flex w-full items-end justify-center border-b border-stone-300 px-1" style={{ height: above + 1 }}>
            {netRevenueKobo > 0 ? (
              <span className="w-full max-w-10 rounded-t bg-stone-900" style={{ height: barHeight(netRevenueKobo) }} />
            ) : null}
          </span>
          <span aria-hidden className="flex w-full items-start justify-center px-1" style={{ height: below }}>
            {netRevenueKobo < 0 ? (
              <span className="w-full max-w-10 rounded-b bg-red-800" style={{ height: barHeight(netRevenueKobo) }} />
            ) : null}
          </span>
          <span className="mt-2 whitespace-nowrap text-[10px] text-stone-500">
            {parseLagosDateInput(day).toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short" })}
          </span>
          <span
            className={cn(
              "whitespace-nowrap text-[10px] font-medium tabular-nums",
              netRevenueKobo < 0 ? "text-red-800" : netRevenueKobo > 0 ? "text-stone-700" : "text-stone-500",
            )}
          >
            {formatShortKobo(netRevenueKobo)}
          </span>
        </li>
      ))}
    </ul>
  );
}
