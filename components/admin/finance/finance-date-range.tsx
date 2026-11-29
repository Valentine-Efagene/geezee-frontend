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
          radius="sm"
          onClick={onMonth}
        >
          This month
        </Button>
        <Button
          type="button"
          variant={rangePreset === "all" ? "primary" : "secondary"}
          size="sm"
          radius="sm"
          onClick={onAll}
        >
          All time
        </Button>
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            radius="sm"
            disabled={rangePreset === "all"}
            className="min-w-[13rem] justify-between gap-2 font-normal text-stone-800"
            aria-label="Choose custom date range"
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
          <Calendar
            mode="range"
            numberOfMonths={2}
            defaultMonth={
              fromDate ? parseLagosDateInput(fromDate) : undefined
            }
            selected={selected}
            onSelect={(range) => {
              onCustomFrom();
              onCustomTo();
              if (range?.from) {
                onFromChange(formatLagosDateInput(range.from));
              }
              if (range?.to) {
                onToChange(formatLagosDateInput(range.to));
              }
              if (range?.from && range?.to) {
                setOpen(false);
              }
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}