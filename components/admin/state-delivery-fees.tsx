import { sanitizeNairaInput } from "@/components/admin/product-listing-wizard/shared";
import { Disclosure } from "@/components/disclosure";
import { Input } from "@/components/ui/input";
import type { StateDeliveryFee } from "@/lib/admin-settings";

type Props = {
  states: StateDeliveryFee[];
  /** Naira as typed, by state code. Blank means the default fee. */
  fees: Record<string, string>;
  defaultFee: string;
  onChange: (code: string, fee: string) => void;
};

export function StateDeliveryFees({
  states,
  fees,
  defaultFee,
  onChange,
}: Props) {
  const count = states.filter((s) => fees[s.code]?.trim()).length;

  return (
    <div className="border-b border-stone-200">
      <Disclosure
        title={`Delivery fees by state${count ? ` (${count} set)` : ""}`}
      >
        <p>Leave a state blank to use the default fee.</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {states.map((state) => (
            <li key={state.code}>
              <label className="block">
                {state.name} (₦)
                <Input
                  className="mt-1"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder={defaultFee}
                  value={fees[state.code] ?? ""}
                  onChange={(e) =>
                    onChange(state.code, sanitizeNairaInput(e.target.value))
                  }
                />
              </label>
            </li>
          ))}
        </ul>
      </Disclosure>
    </div>
  );
}
