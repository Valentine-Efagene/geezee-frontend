"use client";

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
  const presetClass = (active: boolean) =>
    `rounded-sm border px-3 py-1.5 text-sm ${
      active
        ? "border-stone-900 bg-stone-900 text-white"
        : "border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
    }`;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={presetClass(rangePreset === "month")}
          onClick={onMonth}
        >
          This month
        </button>
        <button
          type="button"
          className={presetClass(rangePreset === "all")}
          onClick={onAll}
        >
          All time
        </button>
      </div>
      <label className="block text-sm text-stone-700">
        From
        <input
          type="date"
          className="mt-1 block rounded-sm border border-stone-300 px-3 py-1.5"
          value={rangePreset === "all" ? "" : fromDate}
          disabled={rangePreset === "all"}
          placeholder={rangePreset === "all" ? "All time" : undefined}
          onChange={(e) => {
            onCustomFrom();
            onFromChange(e.target.value);
          }}
        />
      </label>
      <label className="block text-sm text-stone-700">
        To
        <input
          type="date"
          className="mt-1 block rounded-sm border border-stone-300 px-3 py-1.5"
          value={rangePreset === "all" ? "" : toDate}
          disabled={rangePreset === "all"}
          placeholder={rangePreset === "all" ? "All time" : undefined}
          onChange={(e) => {
            onCustomTo();
            onToChange(e.target.value);
          }}
        />
      </label>
    </div>
  );
}