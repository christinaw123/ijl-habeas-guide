// Matching for the city search (/api/places). Pure functions, no Supabase, so
// they can be tested on their own.
//
// A name and a query are compared after normalising both: accents folded
// (Hagåtña = Hagatna), apostrophes dropped (O'Brien = OBrien), other
// punctuation and spaces ignored (St. George = St George = Idyllwild-Pine Cove),
// and common abbreviations read as the full word (Ft = Fort, St = Saint,
// W = West). This covers most of the Sheet's place_aliases tab without loading
// it.

const ABBREVIATIONS: Record<string, string> = {
  ft: "fort",
  st: "saint",
  ste: "sainte",
  mt: "mount",
  pt: "point",
  n: "north",
  s: "south",
  e: "east",
  w: "west",
  hts: "heights",
  spgs: "springs",
  twp: "township",
};

function words(text: string): string[] {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’‘`ʻ]/g, "")
    .split(/[^0-9a-z]+/)
    .filter(Boolean);
}

/** Where a name can match: each point a word starts, normalised, with its rank. */
export type NameKey = { key: string; rank: 0 | 1 | 2 };

/**
 * "El Paso" → elpaso (rank 0, the start), paso (1, a later word).
 * Words inside parentheses rank 2, so "Paso" lists El Paso before
 * "Agua Dulce (El Paso County)".
 */
export function nameKeys(name: string): NameKey[] {
  const paren = name.indexOf("(");
  const outside = words(paren === -1 ? name : name.slice(0, paren)).length;
  const w = words(name).map((t) => ABBREVIATIONS[t] ?? t);
  return w.map((_, i) => ({
    key: w.slice(i).join(""),
    rank: i === 0 ? 0 : i < outside ? 1 : 2,
  }));
}

/**
 * The normalised forms a query may stand for. The last word may still be
 * half-typed, so "St" also matches as plain "st" (Stanton), and a lone "s"
 * after a word may be a dropped apostrophe ("Lee s Summit").
 */
export function queryForms(query: string): string[] {
  const w = words(query);
  let forms = [""];
  w.forEach((t, i) => {
    const options = new Set<string>([ABBREVIATIONS[t] ?? t]);
    if (i === w.length - 1) options.add(t);
    const next: string[] = [];
    for (const f of forms) {
      for (const o of options) next.push(f + o);
      if (t === "s" && i > 0) next.push(f + "s");
    }
    forms = Array.from(new Set(next));
  });
  return forms;
}

/**
 * The best rank of a name for the query (see nameKeys), or null for no
 * match. An empty query matches everything.
 */
export function matchRank(keys: NameKey[], forms: string[]): 0 | 1 | 2 | null {
  if (forms.length === 1 && forms[0] === "") return 0;
  let best: 0 | 1 | 2 | null = null;
  for (const { key, rank } of keys) {
    if ((best === null || rank < best) && forms.some((f) => key.startsWith(f))) best = rank;
  }
  return best;
}
