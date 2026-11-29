"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FinanceDateRange } from "@/components/admin/finance/finance-date-range";
import { FinancePageHeader } from "@/components/admin/finance/finance-page-header";
import { JournalEntryBlock } from "@/components/admin/finance/journal-entry-block";
import { useFinanceRange } from "@/components/admin/finance/use-finance-range";
import {
  fetchJournal,
  fetchLedgerAccounts,
  type FinanceRange,
  type JournalEntry,
  type LedgerAccountRow,
} from "@/lib/admin-finance";

const KINDS = [
  { value: "", label: "All types" },
  { value: "order_payment", label: "order_payment" },
  { value: "order_refund", label: "order_refund" },
  { value: "paystack_settlement", label: "paystack_settlement" },
] as const;

export default function FinanceJournalPage() {
  const searchParams = useSearchParams();
  const initialAccount = searchParams.get("accountCode") ?? "";
  const rangeCtl = useFinanceRange("all");
  const [kind, setKind] = useState("");
  const [accountCode, setAccountCode] = useState(initialAccount);
  const [accounts, setAccounts] = useState<LedgerAccountRow[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLedgerAccounts().then(setAccounts).catch(() => undefined);
  }, []);

  const queryRange = useMemo((): FinanceRange => {
    const base: FinanceRange = {
      ...rangeCtl.range,
      journalLimit: 100,
    };
    if (kind) base.kind = kind as JournalEntry["kind"];
    if (accountCode) base.accountCode = accountCode;
    return base;
  }, [rangeCtl.range, kind, accountCode]);

  const load = useCallback(async () => {
    try {
      setJournal(await fetchJournal(queryRange));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Journal failed");
    }
  }, [queryRange]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-6">
      <FinancePageHeader
        section="Journal"
        title="Journal"
        description="Every money movement, with debit and credit in naira. Filter by account, type or date. Dates use Lagos time."
      />
      <FinanceDateRange
        rangePreset={rangeCtl.rangePreset}
        fromDate={rangeCtl.fromDate}
        toDate={rangeCtl.toDate}
        onMonth={rangeCtl.selectMonth}
        onAll={rangeCtl.selectAll}
        onFromChange={rangeCtl.setFromDate}
        onToChange={rangeCtl.setToDate}
        onCustomFrom={() => rangeCtl.setRangePreset("custom")}
        onCustomTo={() => rangeCtl.setRangePreset("custom")}
      />
      <div className="flex flex-wrap gap-3">
        <label className="text-sm text-stone-700">
          Type
          <select
            className="ml-2 rounded-sm border border-stone-300 px-2 py-1.5 text-sm"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            {KINDS.map((k) => (
              <option key={k.value || "all"} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-stone-700">
          Account
          <select
            className="ml-2 rounded-sm border border-stone-300 px-2 py-1.5 text-sm"
            value={accountCode}
            onChange={(e) => setAccountCode(e.target.value)}
          >
            <option value="">All accounts</option>
            {accounts.map((a) => (
              <option key={a.code} value={a.code}>
                {a.code} {a.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div className="space-y-4">
        {journal.length === 0 ? (
          <p className="text-sm text-stone-500">No journal entries match.</p>
        ) : (
          journal.map((entry) => (
            <JournalEntryBlock key={entry.id} entry={entry} />
          ))
        )}
      </div>
    </div>
  );
}