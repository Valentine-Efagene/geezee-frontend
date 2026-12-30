/** What is chosen in the shop's filters. Prices are typed in naira. */
export type FilterState = {
  q: string;
  texture: string;
  lace: string;
  colour: string;
  length: string;
  min: string;
  max: string;
  sort: string;
  collection: string;
  availability: string;
};

export const emptyFilters: FilterState = {
  q: "",
  texture: "",
  lace: "",
  colour: "",
  length: "",
  min: "",
  max: "",
  sort: "newest",
  collection: "",
  availability: "",
};

/** In the order they appear in the address. */
const KEYS = [
  "q",
  "collection",
  "texture",
  "lace",
  "colour",
  "length",
  "min",
  "max",
  "availability",
  "sort",
] as const;

export function readFilters(get: (key: string) => string | null | undefined): FilterState {
  const state = { ...emptyFilters };
  for (const key of KEYS) state[key] = get(key)?.trim() || emptyFilters[key];
  state.min = wholeNaira(state.min);
  state.max = wholeNaira(state.max);
  return state;
}

export function filtersToParams(state: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of KEYS) {
    if (state[key] && state[key] !== emptyFilters[key]) params.set(key, state[key]);
  }
  return params;
}

/** Digits only, so a pasted "₦150,000" works. Anything too big to be a price is dropped. */
export function wholeNaira(typed: string): string {
  const digits = typed.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return Number(digits) <= 20_000_000 ? digits : "";
}

/** The same choices in the API's words. Search is done on the page. */
export function filtersForApi(state: FilterState): Record<string, string> {
  const query: Record<string, string> = { sort: state.sort };
  for (const key of ["texture", "colour", "lace", "length", "collection", "availability"] as const) {
    if (state[key]) query[key] = state[key];
  }
  // Swapped limits still mean something: whatever lies between them.
  const [low, high] =
    state.min && state.max && Number(state.min) > Number(state.max)
      ? [state.max, state.min]
      : [state.min, state.max];
  if (low) query.minPriceKobo = String(Number(low) * 100);
  if (high) query.maxPriceKobo = String(Number(high) * 100);
  return query;
}

export function hasFilters(state: FilterState): boolean {
  return KEYS.some((key) => state[key] !== emptyFilters[key]);
}

export function priceLabel({ min, max }: Pick<FilterState, "min" | "max">): string {
  const naira = (value: string) => `₦${Number(value).toLocaleString("en-NG")}`;
  if (min && max) return `${naira(min)} to ${naira(max)}`;
  if (min) return `From ${naira(min)}`;
  if (max) return `Up to ${naira(max)}`;
  return "Any";
}
