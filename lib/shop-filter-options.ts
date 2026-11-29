export const RANGE_OPTIONS = [
  { value: "", label: "All" },
  { value: "classic", label: "Classic" },
  { value: "elite", label: "Elite" },
] as const;

export const TEXTURE_OPTIONS = [
  { value: "", label: "All" },
  { value: "straight", label: "Straight" },
  { value: "wavy", label: "Wavy" },
  { value: "curly", label: "Curly" },
] as const;

export const LACE_OPTIONS = [
  { value: "", label: "All" },
  { value: "13x4", label: "13x4" },
  { value: "13x6", label: "13x6" },
  { value: "4x4", label: "4x4" },
  { value: "5x5", label: "5x5" },
] as const;

/** Values must match catalog `colour` field in the API. */
export const COLOUR_OPTIONS = [
  { value: "", label: "All", swatch: null as string | null },
  { value: "Jet black", label: "Jet black", swatch: "#1c1917" },
  { value: "Mocha brown", label: "Mocha brown", swatch: "#6b5344" },
  { value: "Natural black", label: "Natural black", swatch: "#292524" },
  { value: "1B natural black", label: "1B natural black", swatch: "#0c0a09" },
  { value: "Highlighted blonde", label: "Highlighted blonde", swatch: "#d6c4a8" },
  { value: "2 toned brown", label: "2 toned brown", swatch: "#78716c" },
] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

export const AVAILABILITY_OPTIONS = [
  { value: "", label: "All" },
  { value: "published", label: "In stock" },
  { value: "coming_soon", label: "Coming soon" },
] as const;