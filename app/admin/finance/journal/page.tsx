"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FinanceDateRange } from "@/components/admin/finance/finance-date-range";
import { FinancePageHeader } from "@/components/admin/finance/finance-page-header";
import { JournalEntryBlock } from "@/components/admin/finance/journal-entry-block";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFinanceRange } from "@/components/admin/finance/use-finance-range";
import {
  fetchJournal,
  fetchLedgerAccounts,
  type FinanceRange,
  type JournalEntry,
  type LedgerAccountRow,
} from "@/lib/admin-finance";
import { accountName } from "@/lib/ledger-accounts";
import { FinanceJournalListSkeleton } from "@/components/ui/skeleton-layouts";

const KINDS = [
  { value: "", label: "All types" },
  { value: "order_payment", label: "Payments" },
  { value: "order_refund", label: "Refunds" },
  { value: "paystack_fee", label: "Paystack fees" },
  { value: "paystack_settlement", label: "Paystack payouts" },
  { value: "ledger_adjustment", label: "Corrections" },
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
  const [loading, setLoading] = useState(true);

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
    setLoading(true);
    try {
      setJournal(await fetchJournal(queryRange));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Journal failed");
    } finally {
      setLoading(false);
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
        description="Every payment, fee, refund and payout, newest first, in Lagos time. Each one touches at least two accounts, and its debits and credits always match."
        action={
          <Link
            href="/admin/finance/accounts"
            className="text-sm text-stone-600 underline hover:text-stone-900"
          >
            Chart of accounts
          </Link>
        }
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
      <div className="flex flex-wrap gap-4">
        <label className="min-w-[12rem] flex-1 text-sm text-stone-700">
          Type
          <Select
            value={kind || "__all__"}
            onValueChange={(v) => setKind(v === "__all__" ? "" : v)}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              {KINDS.map((k) => (
                <SelectItem
                  key={k.value || "all"}
                  value={k.value || "__all__"}
                >
                  {k.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="min-w-[14rem] flex-1 text-sm text-stone-700">
          Account
          <Select
            value={accountCode || "__all__"}
            onValueChange={(v) => setAccountCode(v === "__all__" ? "" : v)}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="All accounts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All accounts</SelectItem>
              {accounts.map((a) => (
                <SelectItem key={a.code} value={a.code}>
                  {a.code} {accountName(a.code, a.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
      </div>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div className="space-y-4">
        {loading ? (
          <FinanceJournalListSkeleton />
        ) : journal.length === 0 ? (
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