type Photo = { kind: string; colour?: string | null };
type Option = {
  colour?: string;
  length: string | null;
  density: string | null;
  stock: number;
  isDefault: boolean;
};

/** Every colour it comes in, such as "Jet black, Mocha brown". */
export function colourText(product: { colour: string; colours?: string[] }) {
  return product.colours?.length ? product.colours.join(", ") : product.colour;
}

/** A colour's own photos and videos, then those for every colour. All of them when neither has a photo. */
export function mediaForColour<T extends Photo>(media: T[], colour: string): T[] {
  const own = media.filter((m) => m.colour === colour);
  const found = [...own, ...media.filter((m) => !m.colour)];
  return found.some((m) => m.kind === "image") ? found : media;
}

/** The option to start on in a colour: like the current one if possible, and in stock before sold out. */
export function optionInColour<T extends Option>(
  options: T[],
  colour: string,
  current?: T | null,
): T | null {
  const score = (o: T) =>
    (o.stock > 0 ? 8 : 0) +
    (current && o.length === current.length ? 4 : 0) +
    (current && o.density === current.density ? 2 : 0) +
    (o.isDefault ? 1 : 0);
  return options
    .filter((o) => o.colour === colour)
    .reduce<T | null>((best, o) => (best && score(best) >= score(o) ? best : o), null);
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The colours of the rows being edited. A row with none is in the main colour. */
export function rowColours(main: string, rows: { colour: string }[]): string[] {
  const all = rows.length ? rows.map((r) => r.colour.trim() || main.trim()) : [main.trim()];
  const sorted = [...all.filter((c) => same(c, main)), ...all.filter((c) => !same(c, main))];
  return sorted.filter((c, i) => c && sorted.findIndex((other) => same(other, c)) === i);
}
