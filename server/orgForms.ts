import type { LocalOrg } from "./types";

// Stopgap (2026-12-26): a Sheet `form` cell may hold one intake-form link per language,
// written as text instead of a single URL, e.g.
//   hyperlink "English" with https://…/form.pdf. Hyperlink "Spanish" with https://…/form-es.pdf.
// (Center for Immigration and Refugee Assistance). Supabase keeps the cell as written;
// this splits it so the card can show the link for the site's language. Remove once the
// Sheet has a proper per-language format.

// Sheet language label -> site language code (lib/i18n/LanguageContext.tsx `Lang`).
const LANGUAGE_LABELS: Record<string, string> = {
  english: "en",
  spanish: "es",
  "español": "es",
  espanol: "es",
  arabic: "ar",
  "haitian creole": "ht",
  creole: "ht",
  vietnamese: "vi",
  portuguese: "pt",
  chinese: "zh-CN",
};

const LABELLED_LINK = /hyperlink\s+"([^"]+)"\s+with\s+(https?:\/\/\S+)/gi;

/** Per-language links in a `form` cell, keyed by site language code; null for a plain cell. */
export function parseFormLinks(cell: string | null): Record<string, string> | null {
  if (!cell) return null;
  const links: Record<string, string> = {};
  for (const [, label, rawUrl] of cell.matchAll(LABELLED_LINK)) {
    const code = LANGUAGE_LABELS[label.trim().toLowerCase()];
    // The sentence's own full stop follows the URL ("….pdf."); it is not part of the link.
    const url = rawUrl.replace(/[.,;]+$/, "");
    if (code && !links[code]) links[code] = url;
  }
  return Object.keys(links).length > 0 ? links : null;
}

/** Adds `form_urls` to an org whose `form` cell lists per-language links, and points
 *  `form_url` at the English one (or the first) so every other language still gets a link. */
export function withFormLinks(org: LocalOrg): LocalOrg {
  const links = parseFormLinks(org.form_url);
  if (!links) return { ...org, form_urls: null };
  return { ...org, form_url: links.en ?? Object.values(links)[0], form_urls: links };
}
