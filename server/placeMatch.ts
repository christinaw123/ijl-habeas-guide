// Matching for the city search (/api/places). Pure functions, no Supabase, so
// they can be tested on their own.
//
// A name and a query are compared after normalising both: accents folded
// (Hagåtña = Hagatna), apostrophes dropped (O'Brien = OBrien), other
// punctuation and spaces ignored (St. George = St George = Idyllwild-Pine Cove),
// and common abbreviations read as the full word (Ft = Fort, St = Saint,
// W = West). A query that holds a name plus extra words also finds it, and a
// short RENAMED list covers names no rule can derive. Together these cover
// every alias in the Sheet's place_aliases tab that points at a city, without
// loading it.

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

// Names a place goes by that no spelling rule can derive. Each maps the start
// of a normalised query to the form to search for instead (both are tried).
const RENAMED: Record<string, string> = {
  fortcavazos: "forthood", // the base's name 2023–2025
  districtofcolumbia: "washington",
  dc: "washington",
};

/** Where a name can match: each point a word starts, normalised, with its rank. */
export type NameKey = { key: string; rank: 0 | 1 | 2 };
/** A name prepared for matching: its word-start keys and its own words (outside any parentheses). */
export type NameIndex = { keys: NameKey[]; core: string[] };

/**
 * "El Paso" → elpaso (rank 0, the start), paso (1, a later word).
 * Words inside parentheses rank 2, so "Paso" lists El Paso before
 * "Agua Dulce (El Paso County)".
 */
export function nameIndex(name: string): NameIndex {
  const paren = name.indexOf("(");
  const core = words(paren === -1 ? name : name.slice(0, paren)).map((t) => ABBREVIATIONS[t] ?? t);
  const w = words(name).map((t) => ABBREVIATIONS[t] ?? t);
  return {
    keys: w.map((_, i) => ({
      key: w.slice(i).join(""),
      rank: i === 0 ? 0 : i < core.length ? 1 : 2,
    })),
    core,
  };
}

/** A query prepared for matching: the forms it may stand for, and its whole words. */
export type ParsedQuery = { forms: string[]; words: Set<string> };

/**
 * The normalised forms a query may stand for. The last word may still be
 * half-typed, so "St" also matches as plain "st" (Stanton), and a lone "s"
 * after a word may be a dropped apostrophe ("Lee s Summit").
 */
export function parseQuery(query: string): ParsedQuery {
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
  for (const f of [...forms]) {
    for (const [from, to] of Object.entries(RENAMED)) {
      if (f.startsWith(from)) forms.push(to + f.slice(from.length));
    }
  }
  return { forms: Array.from(new Set(forms)), words: new Set(w.map((t) => ABBREVIATIONS[t] ?? t)) };
}

/**
 * The best rank of a name for the query, or null for no match:
 *   0  the name starts with the query
 *   1  a later word of the name does ("Paso" → El Paso)
 *   2  a word inside the name's parentheses does
 *   3  the query holds every word of the name, with more around it
 *      ("Hot Springs National Park", "The Bronx", "City of Industry",
 *      "Fort George G Meade" → Fort Meade)
 * An empty query matches everything.
 */
export function matchRank(name: NameIndex, query: ParsedQuery): 0 | 1 | 2 | 3 | null {
  const { forms } = query;
  if (forms.length === 1 && forms[0] === "") return 0;
  let best: 0 | 1 | 2 | 3 | null = null;
  for (const { key, rank } of name.keys) {
    if ((best === null || rank < best) && forms.some((f) => key.startsWith(f))) best = rank;
  }
  if (best === null && name.core.length > 0 && name.core.every((t) => query.words.has(t))) best = 3;
  return best;
}
