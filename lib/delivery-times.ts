/** The API holds the numbers. Business days after payment; `state` is null for every state not listed by name. */
export type DeliveryTime = {
  label: string;
  state: string | null;
  minDays: number;
  maxDays: number;
};

/** For one order. The dates are null until it is paid. */
export type DeliveryEstimate = {
  minDays: number;
  maxDays: number;
  from: string | null;
  to: string | null;
};

type Range = { minDays: number; maxDays: number };

export const businessDays = ({ minDays, maxDays }: Range) =>
  `${minDays}–${maxDays} business days`;

export function deliveryTimeFor(times: DeliveryTime[], state: string) {
  const name = state.trim().toLowerCase();
  return (
    times.find((t) => t.state?.toLowerCase() === name) ??
    times.find((t) => t.state === null)
  );
}

const day = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** "Tue 1 Dec", from YYYY-MM-DD. */
export const formatDay = (date: string) =>
  day.format(new Date(`${date}T00:00:00Z`)).replace(",", "");

/** "Tue 1 Dec to Wed 2 Dec", or the number of days while there is no payment to count from. */
export function formatEstimate(estimate: DeliveryEstimate) {
  if (!estimate.from || !estimate.to)
    return `${businessDays(estimate)} after payment`;
  return `${formatDay(estimate.from)} to ${formatDay(estimate.to)}`;
}
