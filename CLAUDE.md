# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the **IJL Habeas Guide** — a Next.js web tool built for the Immigrant Justice Lab. It helps users find information about locating detained immigrants, legal resources, and detention facilities. Flow-selection state (what the user picked at each step) lives in `localStorage`. Facility, county, field-office, court, and organization data is served from a Supabase Postgres backend via Next.js API routes.

## Project Rules

These are team decisions, not things you can infer from the code. Follow them unless a teammate says otherwise.

- **Don't add questions to the flow.** The guide is used by families in a crisis, usually in the first 48–72 hours after an arrest, and it deliberately asks only for the arrest state/city and whether/where the person is held. Don't propose new user-facing fields (arrest time, how the person was arrested, etc.), even when they would improve results: they cost privacy, and people who don't know an answer will guess, which makes their results worse. Improvements must come from the existing inputs or from backend data.
- **Never commit private files:** `.env*`, `ONBOARDING.md`, or anything under `data/` except `data/README.md` (scripts, spreadsheets, parquets, local databases).
- **Org data is curated in the Sheet of Record; don't fix it in the app.**
  - Only orgs whose sheet `render` is TRUE may appear on the site. The loader enforces this by writing only rendered orgs to Supabase (there is no `validated` column), so the org queries in `server/queries.ts` don't filter; never insert orgs into `local_orgs` any other way.
  - `org_type` is loaded exactly as written in the sheet, including combined values like `legal, social`. The UI currently checks `org_type === "legal"`, so combined types render as "general"; that's known and waiting on a design change. Don't normalize the data to work around it.
  - Loading orgs replaces the whole list: orgs missing from the newest sheet are deleted from Supabase. Data errors (bad county codes, etc.) should be fixed in the sheet, not patched in code.
- **The "facilities to call" list follows `call_order`.** In the unknown view, `getUnknownResultsData` (`server/queries.ts`) orders facilities by the arrest city's row in the Supabase table `call_order`, built offline by `data/train_call_sort.py` to the spec agreed with the professor (December 2026): the top 10 by a 50/50 mix of where past arrestees from that place were held (DDP data, last 12 months) and the formula max(pop, 1)^0.35 / (miles + 30), then the rest by the formula alone; hold rooms are never ranked. Anything missing from the row sorts by distance (`server/callOrder.ts`). Don't change the ranking without checking with the team. Retrain after loading a new facility tab or place list: a newly shown facility isn't ranked until then.
- **All user-facing text goes through i18n.** Add English strings to `lib/i18n/strings.ts` and render them with `t("key")`; never hardcode text in a component. Translations are machine-generated and refresh daily (or run `npm run translate`), so new text shows in English for other languages until then.
- **Personal preferences go in `CLAUDE.local.md`** (gitignored), not in this file.

## Commands

```bash
npm run dev        # Start development server at localhost:3000
npm run build       # Build for production
npm run start       # Serve the production build
npm run lint        # Run ESLint
npm run translate   # Regenerate public/locales/*.json via MyMemory translation API
npm test            # Run Vitest scenario tests (tests/**/*.test.ts)
```

Tests are Vitest scenario tests in `tests/scenarios/`: each one plays a known user route by calling the real API route handlers in-process (no dev server) against the live Supabase data, so they need `.env`. The expected answers come from the Deportation Data Project backtest data (documented in each test file) and should be re-checked whenever the call order is retrained.

Tests are run by hand (no CI or git hook yet). Run `npm test`:
- after changing `server/queries.ts`, `server/callOrder.ts`, or the `app/api/results/` routes
- after pushing a retrained call order to Supabase
- before merging a branch into `main`

A failure can mean the code broke or the live data changed (retrain, Sheet reload, renamed facility code); check which before changing either.

### Environment

Requires a `.env` with:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
MYMEMORY_EMAIL=          # optional; raises the npm run translate daily limit from ~1,000 to ~10,000 words
```
The Supabase project is on the Pro plan (upgraded December 2026), so it doesn't auto-pause and has daily backups. There is no keep-alive job.

## Architecture

### Multi-Step Detainee Flow

The core feature is a guided multi-step questionnaire. All pages live directly in `app/` (every folder is a URL segment); `app/api/` is the backend half of `app/`. All in-app paths come from `ROUTES` in `lib/routes.ts`; never hardcode them. Old `/detainee/*` URLs and other retired paths are permanently redirected in `next.config.ts`.

1. **Arrest** (`/arrest`, i18n keys `arrest.*`) — Where was the person **arrested**? State and city, both required. State uses `StateCombobox`; city uses `CityCombobox`, which queries `/api/places` and resolves to one or more `county_codes`. There is no free-text or "not listed" option: a "Don't see the city?" link below the card only tells people to pick the closest city.
2. **Detention** (`/detention`, i18n keys `detention.*`) — Does the user know where the person is **held**? (yes/no)
   - "No" → `/results` (unknown view)
   - "Yes" → `/facility`
3. **Facility** (`/facility`, i18n keys `facility.*`) — Which **state and facility** is the person detained in? Facility options are fetched from `/api/facilities?state=`. If the facility isn't listed, the user can either manually type a facility name or view guidance for finding the facility name (help links on the facility page).
   - Completion sets `knowsWhereHeld: true` and goes to `/results` (known view). The facility page also accepts users who answered "No", so the unknown view's "If you find them" link can send them here.

There is no loading interstitial: `Spinner` (`components/ui/spinner.tsx`) appears only while a request is in flight. `useFlowState().setFlow` writes localStorage synchronously, so a page can update state and navigate immediately.

Each step validates its own required fields before proceeding. Steps also guard against direct URL access by redirecting back to earlier steps when prerequisite state is missing.

`/results` is a single page: `app/results/page.tsx` guards the flow (redirecting to the first unanswered step) and renders `KnownResults` or `UnknownResults` (`results/_components/known/`, `.../unknown/`) based on `flow.detention.knowsWhereHeld`. Both views use the shared `ResultsLayout` (back link, title, location badges, intro, tab bar) and keep their own data fetching, tab state and modals; each tab is its own component. Each view has three tabs:
- Unknown view: **Call Facilities** (facility cards, in `call_order` order), **Search Online** (ICE Detainee Locator, VINELink, EOIR ACIS), **Get Help** (local orgs). Call Facilities and Search Online each end with a "Found the person? Select the facility name" link to `/facility`.
- Known view: **Contact the Person**, **Get Help** (local orgs), **Legal Options** (field office, district court).

Both Get Help tabs share `GetHelpHeader` (`results/_components/`) and `components/OrgCard.tsx`. Tabs are client-side only; switching tabs doesn't call the API. `results/_lib/` holds the unknown view's view-model `types.ts` and Supabase→view-model `mappers.ts`. Static legal explainers: `/learn-more/bonds`, `/learn-more/habeas`.

### State Management (`lib/flow/`)

Client-side flow selections are managed by `useFlowState` (`lib/flow/useFlowState.tsx`). It:
- Reads/writes a `FlowState` object to `localStorage` under `FLOW_STORAGE_KEY` (`ijl_detainee_flow_v1`, kept unchanged so in-progress sessions survive; defined in `lib/flow/storageKeys.ts`), validating shape on read via `isValidFlowState` (drops and resets on anything malformed)
- Exposes `{ flow, setFlow, hydrated, reset }`
- Returns `hydrated: false` until the localStorage read completes (via `useLayoutEffect` to avoid a blank-state flash) — pages render `null` until hydrated
- The homepage calls `reset()` on mount to clear any previous session

The state shape is defined in `lib/flow/types.ts`:
```ts
FlowState = {
  arrest: { state: string; city: string | null; county_codes: string[] | null }
  detention: { knowsWhereHeld: boolean | null; detainedState: string | null; facilityId: string | null }
}
```

### Repo layout: frontend / backend / data

- **Frontend:** `app/` pages (everything except `app/api/`), `app/layout.tsx` + `globals.css`, `components/`, `lib/` (flow, i18n, routes, utils, static `lib/constants/` lookups), `public/`, `scripts/translate.ts`
- **Backend:** `app/api/` (thin handlers; Next requires them under `app/`), `server/` (`supabase.ts`, `queries.ts`, `types.ts`, `geo.ts`), `proxy.ts` (rate limit; must stay at the root)
- **Data:** `data/` — the Python Sheet-of-Record → Supabase pipeline (`publish_local_orgs.py`, `make_publish.py`, `publish_to_supabase.py`); `data/parquets/` and `data/update_xlsx/` are gitignored local data. Only `data/README.md` is committed; the scripts themselves are kept local, so a fresh clone won't have them. Run scripts from the repo root. The app never imports from `data/`.

### Backend (`app/api/`, `server/`)

All geographic/facility/organization data comes from Supabase, accessed only through Next.js API routes (the browser never talks to Supabase directly). `server/supabase.ts` and `server/queries.ts` `import "server-only"`, so importing them from frontend code fails the build; frontend code may import types (only) from `server/types.ts`, which holds every API response shape including `PlaceResult`:

- `GET /api/places?state=&q=` — autocomplete city search, grouped by `place_display` with associated `county_codes` (backs `CityCombobox`). `searchPlaces` (`server/queries.ts`) keeps each state's names in memory for 10 minutes and matches them with `server/placeMatch.ts`, which ignores accents, apostrophes and punctuation, reads common abbreviations as the full word (St = Saint, Ft = Fort, W = West), finds a name inside a longer query ("The Bronx", "Hot Springs National Park"), and keeps a short `RENAMED` list for names no rule derives (Fort Cavazos → Fort Hood, DC → Washington). That stands in for the Sheet's `place_aliases` tab, which isn't loaded. County rows (`row_source = 'county-fallback'`) are hidden unless the county has no other entry.
- `GET /api/facilities?state=` — facilities for a detained-state (backs the facility page dropdown). Hold rooms (`facility_kind = 'Hold'`, the Sheet's marker) are left out here and in the unknown view's call list, so a state whose only facilities are hold rooms (Delaware, Puerto Rico, the Virgin Islands) has none to pick, like DC; people can still type a name.
- `GET /api/results/known?facilityCode=` — full results bundle for a known facility (facility details, field office, district court, local orgs) via `getResultsData`
- `GET /api/results/unknown?state=&countyCodes=` — results bundle when the facility is unknown, scoped by county codes or falling back to state-wide

Query logic lives in `server/queries.ts`, which reads from Supabase tables including `facilities_live`, `place_county`, `county_field_office`, `field_offices`, `county_district`, `us_districts_addresses`, `org_county_coverage`, `local_orgs`, and `county_hold_rooms` (the "Right after arrest" hold rooms per arrest county, loaded from the Sheet's `locate_county` tab under a clearer name). `STATE_ABBREVIATIONS` (`lib/constants/stateAbbreviations.ts`) bridges full state names to the abbreviation-prefixed county codes (e.g. `NE_Lincoln`) used throughout.

### Internationalization (`lib/i18n/`)

i18n is implemented, not just a UI stub:
- `lib/i18n/strings.ts` — the source-of-truth registry of English strings, keyed by page/component (e.g. `arrest.title`)
- `lib/i18n/LanguageContext.tsx` — defines `Lang` (`en | es | ar | ht | vi | pt | zh-CN`) and the `useLanguage()` hook exposing `{ lang, setLang, t, loading }`
- `lib/i18n/LanguageProvider.tsx` — on language switch, fetches `/locales/{lang}.json`, caches it in `localStorage` keyed by a checksum of `STRINGS` (so edits to English source strings invalidate stale cached translations), and persists the chosen language across sessions
- `components/layout/LanguageToggle.tsx` — the language `<select>` in the header
- `scripts/translate.ts` (`npm run translate`) — generates `public/locales/*.json` by calling the free MyMemory translation API, hashing each source string to only re-translate what changed (tracked in `public/locales/.hashes.json`)
- `.github/workflows/translate.yml` — runs the translate script daily at 6am UTC (or manually from the Actions tab) and commits updated locale files with `[skip ci]`; it does not run on push

### Styling

- **Tailwind CSS v4** with PostCSS — no `tailwind.config.js` (v4 uses `postcss.config.mjs`)
- Design tokens defined as CSS custom properties in `app/globals.css`:
  - `--ijl-navy`, `--ijl-title`, `--ijl-accent` (`#5A5A8A`), `--ijl-muted`, `--ijl-border`, `--ijl-cta-bg`
  - `--font-proxima` (Proxima Nova loaded via `@font-face` from `/public/fonts/`)
- **Fonts**: Oswald (via `next/font/google`) and Proxima Nova (local woff2 files: Regular, Semibold, Bold). The `@font-face` weights in `globals.css` match the files: 400 = Regular, 500–600 = Semibold (there's no Medium file, so `font-medium` also renders Semibold), 700–900 = Bold. `<body>` uses `antialiased` so text renders at the same weight as the Figma prototype.
- Use the `.oswald` CSS class to apply Oswald font (not Tailwind utility)
- The app is fixed to light mode — no dark mode support

### UI Components

- `components/ui/select.tsx` — Radix UI `@radix-ui/react-select` wrapper, used only by `LanguageToggle`; `components/ui/select-scroll-fix.tsx` undoes Radix's body scroll lock
- `components/ui/search-combobox.tsx` — hand-rolled accessible type-to-filter combobox (not Radix) with keyboard nav; used for the facility field and wrapped by `state-combobox.tsx` (options from `lib/constants/usStates.json`, the 50 states plus DC, and `usTerritories.json`, the four territories with ICE facilities; every name needs an entry in `STATE_ABBREVIATIONS`). Also exports `FIELD_INPUT_CLASS`, the shared text-field style. `components/ui/city-combobox.tsx` is the same pattern but fetches from `/api/places` as you type. Comboboxes take an `id` so the field's visible `<label htmlFor>` names them.
- `components/ui/button.tsx` — shared `Button` plus `GOLD_PILL_CLASS`/`GOLD_PILL_HOVER_CLASS` (the gold pill CTA used by "Get Started" and "Continue"); `components/ui/spinner.tsx` — in-flight loading indicator
- `components/layout/QuestionLayout.tsx` — shared frame for `/arrest`, `/detention`, `/facility`: back link, icon + heading, centered 600px card, Continue button. Also exports `QuestionField` (label + input), `QuestionError`, and `QuestionHelp` (the "Don't see the …?" link that reveals a help panel)
- `components/layout/` — `Header`, `Footer`, `LanguageToggle`, `BackButton`, and `Container` (the 832px content column; header, back bar and homepage hero all use it so the logo, back link and hero text line up)
- `components/OrgCard.tsx` — org card for both results views' Get Help tabs
- `components/Modal.tsx` — the shared modal dialog used by both results pages
- Convention: a component used by one page lives in that page's `_components/` folder (non-component helpers in `_lib/`); promote it to `components/` once a second page needs it
- `lib/utils.ts` — `cn()` helper using `clsx` + `tailwind-merge`, plus `sanitizeUrl()` used before rendering user-facing external links on the results pages

### Layout

`app/layout.tsx` wraps all pages with `<LanguageProvider>`, `<Header>`, and `<Footer>` (plus `<SelectScrollFix />`), and mounts Vercel `<Analytics />` and `<SpeedInsights />`. The `<Header>` includes the IJL logo (served from `/public/IJLlogo.png`) and `<LanguageToggle>`, which now drives real i18n (see above), not just local UI state.
