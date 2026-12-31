"use client";

import { useEffect, useState } from "react";
import { PlainLink } from "@/components/ui/plain-link";
import { FinancePageHeader } from "@/components/admin/finance/finance-page-header";
import {
  fetchLedgerAccounts,
  formatKobo,
  type LedgerAccountRow,
} from "@/lib/admin-finance";
import {
  accountMeaning,
  accountName,
  accountTypeLabel,
  belowZeroNote,
} from "@/lib/ledger-accounts";
import { cn } from "@/lib/cn";
import { FinanceOrdersTableSkeleton } from "@/components/ui/skeleton-layouts";

export default function FinanceAccountsPage() {
  const [accounts, setAccounts] = useState<LedgerAccountRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchLedgerAccounts()
      .then(setAccounts)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load accounts"),
      )
      .finally(() => setLoading(false));
  }, []);

  const total = (type: string) =>
    formatKobo(
      accounts
        .filter((a) => a.type === type)
        .reduce((sum, a) => sum + (a.balanceKobo ?? 0), 0),
    );

  return (
    <div className="mx-auto min-w-0 max-w-5xl space-y-6">
      <FinancePageHeader
        section="Accounts"
        title="Chart of accounts"
        description="Every naira is recorded in one of these accounts. Balances are for all time."
      />
      {error ? (
        <p className="rounded-sm bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      {loading ? (
        <FinanceOrdersTableSkeleton />
      ) : (
      <div className="overflow-hidden rounded-none border border-stone-200 bg-white">
        <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
          <h2 className="text-sm font-medium text-stone-900">Ledger accounts</h2>
          <span className="text-xs text-stone-500">{accounts.length} active</span>
        </div>
        <div className="relative overflow-x-auto" role="region" aria-label="Ledger accounts" tabIndex={0}>
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-2 font-medium">Code</th>
                <th className="px-4 py-2 font-medium">Account</th>
                <th className="px-4 py-2 font-medium">Type</th>
                <th className="px-4 py-2 text-right font-medium">Balance</th>
                <th className="px-4 py-2 font-medium">
                  <span className="sr-only">Journal</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {accounts.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-stone-500"
                  >
                    No accounts found.
                  </td>
                </tr>
              ) : (
                accounts.map((a) => (
                  <tr key={a.code} className="hover:bg-stone-50/80">
                    <td className="px-4 py-3 font-mono text-stone-800">
                      {a.code}
                    </td>
                    <td className="px-4 py-3 text-stone-900">
                      {accountName(a.code, a.name)}
                      <p className="mt-0.5 max-w-sm text-xs leading-relaxed text-stone-500">
                        {accountMeaning(a.code)}
                        {a.code === "1100" || a.code === "1200"
                          ? ` ${belowZeroNote(a.code, a.balanceKobo ?? 0)}`
                          : null}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-stone-600">
                      {accountTypeLabel(a.type)}
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3 text-right tabular-nums text-stone-900",
                        a.balanceKobo === undefined && "text-stone-500",
                      )}
                    >
                      {a.balanceKobo !== undefined
                        ? formatKobo(a.balanceKobo)
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <PlainLink
                        href={`/admin/finance/journal?accountCode=${encodeURIComponent(a.code)}`}
                        tone="muted"
                        size="sm"
                      >
                        Journal
                      </PlainLink>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {accounts.length > 0 ? (
          <p className="border-t border-stone-100 px-4 py-3 text-xs leading-relaxed text-stone-600">
            How they fit together: money you have ({total("asset")}) = money
            collected ({total("revenue")}) less money taken off (
            {total("contra_revenue")}).
          </p>
        ) : null}
      </div>
      )}
    </div>
  );
}