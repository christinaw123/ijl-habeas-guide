# data/

Pipeline experimentation and data validation. It's Python, separate from the Next.js app, and the app never imports anything from here. (Not to be confused with `lib/constants/`, which holds the app's static lookups.)

The site's reference data (facilities, field offices, courts, local orgs, county coverage) comes from a curated spreadsheet, the **Sheet of Record**. Scripts here validate it and load it into Supabase, and the app reads it from there through `server/queries.ts`.

| Path | What it is |
|---|---|
| `publish_local_orgs.py` | Loads the Sheet of Record's `local_orgs` tab into Supabase. Runs a dry run (diff + preview CSV) unless you pass `--push`. |
| `publish_courts.py` | Loads the `county_district` and `us_districts_addresses` tabs into the tables of the same names. |
| `publish_place_county.py` | Loads the `place_county` tab (named rows only, the live table's six columns) into `place_county`. |
| `publish_hold_rooms.py` | Loads the hold-room columns of the `locate_county` tab into **`county_hold_rooms`**. The table has a different name from the tab on purpose: it holds only the hold-room picks per arrest county, and "locate_county" didn't say that. |
| `publish_facilities.py` | Loads the `facility` tab into `facilities_published` (only the live table's columns; the site reads it through the `facilities_live` view). Replaces the table to match the Sheet. |
| `train_call_sort.py` | Builds the "facilities to call" order for every dropdown place from DDP arrests and the Sheet, and replaces the `call_order` table with `--push`. A dry run prints coverage and a backtest. Re-run after loading a new facility tab or place list. |
| `make_publish.py`, `publish_to_supabase.py` | Build the family-facing publish CSV from the master sheet and upsert it. |
| `update_xlsx/` | Sheet of Record versions, backups and preview CSVs. **Gitignored.** |
| `parquets/` | ICE arrest/detention data and the analysis used to rank the "facilities to call" list. **Gitignored.** |

Every `publish_*.py` script does a dry run unless you pass `--push`, and a push backs up the table first and writes in one transaction. Run the scripts from the repo root (for example `python3 data/publish_local_orgs.py`). They read credentials from the repo's `.env` and never print them. Ask Christina before running anything with `--push`, since it writes to the production database.
