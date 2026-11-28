import { cn } from "@/lib/cn";
import { WIZARD_STEPS } from "./constants";

type Props = {
  step: number;
  maxReachable: number;
  onGoTo?: (step: number) => void;
};

export function WizardStepper({ step, maxReachable, onGoTo }: Props) {
  return (
    <ol className="mt-8 grid gap-4 border-b border-stone-200 pb-8 sm:grid-cols-4">
      {WIZARD_STEPS.map((s) => {
        const done = step > s.id;
        const active = step === s.id;
        const reachable = s.id <= maxReachable;
        const Circle = (
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium",
              active && "border-stone-900 bg-stone-900 text-white",
              done && !active && "border-stone-900 bg-stone-900 text-white",
              !active && !done && "border-stone-300 text-stone-500",
            )}
          >
            {done ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path
                  d="M3 7.5 5.5 10 11 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              s.id
            )}
          </span>
        );

        return (
          <li key={s.id} className="flex gap-3">
            {reachable && onGoTo && (done || active) ? (
              <button
                type="button"
                onClick={() => onGoTo(s.id)}
                className="flex gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
              >
                {Circle}
                <span>
                  <span
                    className={cn(
                      "block text-sm font-medium",
                      active ? "text-stone-900" : "text-stone-700",
                    )}
                  >
                    {s.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-stone-500">
                    {s.subtitle}
                  </span>
                </span>
              </button>
            ) : (
              <div className="flex gap-3">
                {Circle}
                <span>
                  <span className="block text-sm font-medium text-stone-600">
                    {s.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-stone-500">
                    {s.subtitle}
                  </span>
                </span>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}