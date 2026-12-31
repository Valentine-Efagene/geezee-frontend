import { formatLagosDate } from "./lagos-time.ts";

/** "full" is built in. The shop makes the others. */
export type PlanKind = "full" | "installment" | "preorder";

/** Percentages are in hundredths of a percent, so 2550 is 25.5%. */
export type PlanStep = { percentBps: number; daysAfter: number };

export type PaymentPlan = {
  id: string;
  name: string;
  kind: PlanKind;
  active: boolean;
  allProducts: boolean;
  graceDays: number;
  cancellationFeeBps: number;
  steps: PlanStep[];
  /** Empty when it covers every product. */
  productIds: string[];
};

/** How an order paid in parts is going. */
export type OrderPlan = {
  name: string;
  kind: PlanKind;
  paidKobo: number;
  outstandingKobo: number;
  /** Null when there is no payment to make. */
  nextAmountKobo: number | null;
  /** A day, such as "2026-12-30". Null until the first payment. */
  nextDueOn: string | null;
  late: boolean;
  /** Late for longer than the plan allows. */
  lapsed: boolean;
  canPay: boolean;
  feeBps: number;
  graceDays: number;
  /** Set once it is being cancelled. */
  cancellationFeeKobo: number | null;
  /** A pre-order whose piece has not come in. */
  waitingForStock?: boolean;
  payments: {
    position: number;
    amountKobo: number;
    daysAfter: number;
    dueOn: string | null;
    paidAt: string | null;
  }[];
};

export type QuoteLine = {
  variantId: string;
  quantity: number;
  unitPriceKobo: number;
  /** The usual price, while it is in a sale. */
  wasPriceKobo: number | null;
};

export type QuotePlan = {
  id: string;
  name: string;
  kind: PlanKind;
  /** A sale can make one way of paying cheaper than another. */
  subtotalKobo: number;
  lines: QuoteLine[];
  totalKobo: number;
  feeBps: number;
  graceDays: number;
  payments: { amountKobo: number; dueOn: string }[];
};

export const ALL_BPS = 10_000;

export const formatPercent = (bps: number) => `${bps / 100}%`;

/** "1 Dec 2026" from "2026-12-01". */
export const formatDay = (day: string) => formatLagosDate(`${day}T12:00:00Z`);

/** What was typed, in hundredths of a percent. Null when it is not a percentage with at most two decimals. */
export function parsePercent(typed: string): number | null {
  const text = typed.trim().replace(/%$/, "").trim();
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return null;
  const bps = Math.round(Number(text) * 100);
  return bps <= ALL_BPS ? bps : null;
}

const parseDays = (typed: string) =>
  /^\d{1,4}$/.test(typed.trim()) ? Number(typed) : null;

/** A payment as typed. The first is always due at checkout, so its days are not asked for. */
export type StepDraft = { percent: string; days: string };

/** Above 0 when some of the price is not covered yet, and below 0 when the payments come to more than it. */
export function leftToAssign(steps: StepDraft[]) {
  return (
    ALL_BPS - steps.reduce((sum, s) => sum + (parsePercent(s.percent) ?? 0), 0)
  );
}

/** What is wrong with each field, by its id. Empty when the payments can be saved. */
export function stepErrors(steps: StepDraft[]): Record<string, string> {
  const errors: Record<string, string> = {};
  let before = 0;
  steps.forEach((step, i) => {
    if (!parsePercent(step.percent)) {
      errors[`percent-${i}`] = "Enter a percentage above 0";
    }
    if (i === 0) return;
    const days = parseDays(step.days);
    if (!days) errors[`days-${i}`] = "Enter the number of days";
    else if (days <= before) {
      errors[`days-${i}`] = `Must be more than ${before} days`;
    }
    before = days ?? before;
  });
  return errors;
}

export function toSteps(steps: StepDraft[]): PlanStep[] {
  return steps.map((step, i) => ({
    percentBps: parsePercent(step.percent) ?? 0,
    daysAfter: i === 0 ? 0 : (parseDays(step.days) ?? 0),
  }));
}

/** What each payment comes to, as the API works it out: whole naira, and the last one takes what is left. */
export function examplePayments(priceKobo: number, steps: PlanStep[]) {
  let left = priceKobo;
  return steps.map((step, i) => {
    const share =
      Math.floor((priceKobo * step.percentBps) / ALL_BPS / 100) * 100;
    const amountKobo = i === steps.length - 1 ? left : share;
    left -= amountKobo;
    return { amountKobo, daysAfter: step.daysAfter };
  });
}
