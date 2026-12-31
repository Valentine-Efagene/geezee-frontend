import { PlainLink } from "@/components/ui/plain-link";
import type { JournalEntry } from "@/lib/admin-finance";
import { formatLagosDateTime } from "@/lib/lagos-time";
import {
  formatJournalLineAmount,
  journalKindLabel,
  journalSentence,
  orderIdOf,
  orderNumberFromUuid,
} from "@/lib/finance-journal-ui";
import { accountName, lineDirection } from "@/lib/ledger-accounts";

export function JournalEntryBlock({ entry }: { entry: JournalEntry }) {
  const orderId = orderIdOf(entry);
  const orderNum = orderId ? orderNumberFromUuid(orderId) : null;

  return (
    <article className="rounded-none border border-stone-200 bg-white p-4 text-sm">
      <JournalEntryBlockHeader
        entry={entry}
        orderId={orderId}
        orderNum={orderNum}
      />
      <table className="mt-3 w-full text-left text-xs">
        <thead className="text-stone-500">
          <tr>
            <th className="pb-2 font-medium">Account</th>
            <th className="pb-2 text-right font-medium">Debit</th>
            <th className="pb-2 text-right font-medium">Credit</th>
          </tr>
        </thead>
        <tbody className="text-stone-800">
          {entry.lines.map((line) => (
            <tr key={`${entry.id}-${line.accountCode}`} className="border-t border-stone-100">
              <td className="py-2">
                <span className="font-mono text-stone-600">{line.accountCode}</span>{" "}
                {accountName(line.accountCode, line.accountName)}{" "}
                <span className="whitespace-nowrap text-stone-500">· goes {lineDirection(line)}</span>
              </td>
              <td className="py-2 text-right font-mono tabular-nums">
                {formatJournalLineAmount(line.debitKobo)}
              </td>
              <td className="py-2 text-right font-mono tabular-nums">
                {formatJournalLineAmount(line.creditKobo)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}

function JournalEntryBlockHeader({
  entry,
  orderId,
  orderNum,
}: {
  entry: JournalEntry;
  orderId: string | null;
  orderNum: string | null;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <p className="font-medium text-stone-900">
          {journalKindLabel(entry.kind)}
          {orderNum && orderId ? (
            <>
              {" "}
              — Order{" "}
              <PlainLink
                href={`/admin/orders/${orderId}`}
                tone="emphasis"
                className="font-mono"
              >
                {orderNum}
              </PlainLink>
            </>
          ) : null}
        </p>
        <p className="mt-1 text-stone-600">{journalSentence(entry)}</p>
        <p className="mt-1 break-all font-mono text-xs text-stone-500">
          {entry.reference}
        </p>
      </div>
      <time className="shrink-0 text-xs text-stone-500">
        {formatLagosDateTime(entry.postedAt)}
      </time>
    </div>
  );
}
