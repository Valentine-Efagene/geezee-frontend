import { cn } from "@/lib/cn";

type Option = { value: string; label: string };

type Props = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  name: string;
};

export function SegmentedControl({ options, value, onChange, name }: Props) {
  return (
    <div
      className="flex flex-wrap gap-0 rounded-none border border-stone-200 bg-stone-50 p-0.5"
      role="group"
      aria-label={name}
    >
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex-1 rounded-sm px-3 py-2 text-sm capitalize transition-colors",
              selected
                ? "bg-white font-medium text-stone-900 shadow-sm"
                : "text-stone-600 hover:text-stone-900",
            )}
            aria-pressed={selected}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}