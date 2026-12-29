"use client";

import { useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  formatLagosDateInput,
  parseLagosDateInput,
} from "@/lib/lagos-time";
import type { FinanceRangePreset } from "./use-finance-range";

type Props = {
  rangePreset: FinanceRangePreset;
  fromDate: string;
  toDate: string;
  onMonth: () => void;
  onAll: () => void;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
  onCustomFrom: () => void;
  onCustomTo: () => void;
};

function formatYmdLabel(ymd: string, withYear = true): string {
  const [y, m, d] = ymd.split("-").map((n) => Number(n));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" as const } : {}),
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function formatRangeLabel(fromDate: string, toDate: string): string {
  if (fromDate === toDate) {
    return formatYmdLabel(fromDate);
  }
  const fromYear = fromDate.slice(0, 4);
  const toYear = toDate.slice(0, 4);
  const left = formatYmdLabel(fromDate, fromYear !== toYear);
  const right = formatYmdLabel(toDate);
  return `${left} – ${right}`;
}

export function FinanceDateRange({
  rangePreset,
  fromDate,
  toDate,
  onMonth,
  onAll,
  onFromChange,
  onToChange,
  onCustomFrom,
  onCustomTo,
}: Props) {
  const [open, setOpen] = useState(false);
  const [firstDay, setFirstDay] = useState<Date | null>(null);

  function changeOpen(next: boolean) {
    setFirstDay(null);
    setOpen(next);
  }

  const selected = useMemo((): DateRange | undefined => {
    if (rangePreset === "all" || !fromDate || !toDate) {
      return undefined;
    }
    return {
      from: parseLagosDateInput(fromDate),
      to: parseLagosDateInput(toDate),
    };
  }, [rangePreset, fromDate, toDate]);

  const triggerLabel =
    fromDate && toDate && rangePreset !== "all"
      ? formatRangeLabel(fromDate, toDate)
      : "Pick a date range";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={rangePreset === "month" ? "primary" : "secondary"}
          size="sm"
          onClick={onMonth}
        >
          This month
        </Button>
        <Button
          type="button"
          variant={rangePreset === "all" ? "primary" : "secondary"}
          size="sm"
          onClick={onAll}
        >
          All time
        </Button>
      </div>

      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="min-w-[13rem] justify-between gap-2 font-normal text-stone-800"
            aria-label={`${triggerLabel}, change dates`}
          >
            <span className="truncate">{triggerLabel}</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              className="shrink-0 text-stone-500"
              aria-hidden
            >
              <path
                d="M2 2h8v8H2z M3.5 1v1.5 M8.5 1v1.5 M2 4.5h8"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <p className="px-4 pt-3 text-xs text-stone-600" aria-live="polite">
            {firstDay ? "Now choose the last day" : "Choose the first day"}
          </p>
          <Calendar
            mode="range"
            numberOfMonths={2}
            defaultMonth={
              fromDate ? parseLagosDateInput(fromDate) : undefined
            }
            selected={firstDay ? { from: firstDay } : selected}
            onSelect={(_, day) => {
              // The first tap starts a new range and the second ends it, in either order.
              if (!firstDay) {
                setFirstDay(day);
                return;
              }
              const [from, to] = firstDay <= day ? [firstDay, day] : [day, firstDay];
              onCustomFrom();
              onCustomTo();
              onFromChange(formatLagosDateInput(from));
              onToChange(formatLagosDateInput(to));
              changeOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}