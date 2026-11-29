"use client";

import { useMemo, useState } from "react";
import {
  endOfLagosDay,
  formatLagosDateInput,
  parseLagosDateInput,
  startOfLagosDay,
  startOfLagosMonth,
} from "@/lib/lagos-time";
import type { FinanceRange } from "@/lib/admin-finance";

export type FinanceRangePreset = "month" | "all" | "custom";

export function useFinanceRange(initial: FinanceRangePreset = "month") {
  const [rangePreset, setRangePreset] =
    useState<FinanceRangePreset>(initial);
  const [fromDate, setFromDate] = useState(() =>
    formatLagosDateInput(startOfLagosMonth()),
  );
  const [toDate, setToDate] = useState(() => formatLagosDateInput());

  const range = useMemo((): FinanceRange => {
    if (rangePreset === "all") {
      return { all: true, journalLimit: 100 };
    }
    return {
      from: startOfLagosDay(parseLagosDateInput(fromDate)).toISOString(),
      to: endOfLagosDay(parseLagosDateInput(toDate)).toISOString(),
    };
  }, [rangePreset, fromDate, toDate]);

  const periodLabel =
    rangePreset === "all"
      ? "all time"
      : rangePreset === "month"
        ? "this month"
        : "selected period";

  return {
    rangePreset,
    setRangePreset,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    range,
    periodLabel,
    selectMonth: () => {
      setRangePreset("month");
      setFromDate(formatLagosDateInput(startOfLagosMonth()));
      setToDate(formatLagosDateInput());
    },
    selectAll: () => {
      setRangePreset("all");
      setFromDate("");
      setToDate("");
    },
  };
}