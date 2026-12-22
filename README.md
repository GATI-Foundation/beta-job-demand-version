# GATI Skills-Mobility Dashboards: BA (Bundesagentur für Arbeit) edition

Same site, same files and same CSV schema as `GATI-Foundation/job-demand-dashboard`, filled with
BA Jobbörse postings instead of StepStone. Built by `ba_kaggle_pipeline.ipynb` (cell 11 writes
`data/germany/<sector>.csv`, cell 14 writes `content/<sector>-ba-*.html`).

What differs from the StepStone dashboard (everything else is unchanged):

| File | Change |
| --- | --- |
| `assets/js/sectors.js` | `source` = BA Jobbörse, `weekWindow: 26`, staticTabs point to `content/<sector>-ba-about.html` and `-ba-indicators.html` |
| `assets/js/data-loader.js` | optional `sector.weekWindow` (weekly chart covers the last N weeks, older postings still counted). Math.min/max over all rows replaced by a loop (the old call overflows the stack above about 120,000 rows) |
| `assets/js/dashboard.js` | per-week KPI and snapshot note respect `weekWindow` |
| `dashboard.html`, `germany.html` | source labels |
| `content/` | BA "About & Methods" and "BA Indicators" tabs (generated) |

Column contract: the 23 StepStone columns + the Stage 3 ISIC columns, then BA extras
(`KldB_5`, `Skill_Level`, `In_ISCO_Scope`, `Title_DE`, `PLZ`, `Days_Open`, salary range, `Posting_Source`,
`Core_Employer_Type`, `German_CEFR_Level`, visa and relocation flags, `BA_Hard_To_Fill_Flag`). The loader ignores extras.

File size: `construction.csv` is about 88 MB. GitHub accepts it (hard limit 100 MB) but warns above 50 MB.
Set `DASHBOARD_IN_SCOPE_ONLY = True` in the notebook to cut it to in-scope occupations only.

### Public data and the PRD review changes

The same review changes as the StepStone version 2 are applied here (see
`GATI-Foundation/job-demand-dashboard` PRs #1 to #7): no "Ask the data" assistant,
totals only with no employer names or links, Data notes and chart notes, the sector
scope rule, and the "Who Placed the Postings" chart. Everything BA-specific above is kept.

The notebook output now goes to `data-private/germany/<sector>.csv` (git-ignored).
`npm run build:data` writes the public files in `data/germany/`. It drops `Company_Name`,
`Description`, `Requirements`, `Benefits`, `Job_URL` and the free-text `Salary`, hashes
`Job_ID` and `Company_Name`, removes emails and phone numbers from `Job_Title` and
`Title_DE`, and keeps every BA extra column listed above. After the public build,
`construction.csv` is about 72 MB.

### PRD follow-ups (official statistics, signals, overview)

- **Validation tab.** Below the EURES embed, three views compare the sector with BA's own
  statistics: a match score for occupations, occupation groups, states and employer
  industries; the share of postings in BA shortage occupations by state (Engpassanalyse
  2025); and BA approvals for non-EU workers in 2025 by state and by occupation group.
  The figures come from `data/official/ba-official-2025.json`, built by
  `npm run build:official` from the two BA downloads kept in `data-private/official/`
  (source links are in `scripts/build-official.py`).
- **Visa & Language tab.** Visa, permit or recognition support, relocation help and the
  German level asked for, by ISCO-4 occupation, read from the full-text sample. Marked
  Experimental until the accuracy is measured.
- **Accuracy of the signals.** `python3 scripts/build-visa-sample.py` drew 300 postings
  for hand-labelling into `data-private/visa-accuracy/visa-labelling-sample.xlsx`. Once
  at least 200 are labelled, `python3 scripts/score-visa-accuracy.py` writes the
  precision and recall to `data/germany/visa-accuracy.json`, and the tab shows them.
- **All four sectors together.** `npm run build:overview` writes
  `data/germany/overview.json` (aggregate counts after the same rules), shown on
  `germany.html`. The four BA collections do not overlap, so the sectors add up. Note that
  `Job_ID` restarts at BA-1 in every sector file, so `Posting_Key` only identifies a
  posting within one sector.
- **BA labour market this month** (Validation tab, section 6). `embeds/ba-labour-market.html`
  is an interactive GATI view of BA's monthly "Arbeitsmarkt nach Berufen (KldB 2010)" tables:
  registered vacancies, unemployed, unemployed per vacancy and vacancies registered over 12
  months, by state and skill level, for each sector's occupation groups, with a 12-month trend.
  Each month: add the new file as `data-private/official/berufe/ba-berufe-YYYYMM.xlsx` (BA
  download link in `scripts/build-ba-monthly.py`), then run `npm run build:overview` and
  `npm run build:ba-monthly`. The yearly district figures in the `badata` R package
  (RegioHub, 2012 to 2025) were reviewed for this view but are not used yet.
- **Skills tab.** Skills, qualifications, languages, personal skills and job conditions read
  from the posting text with transparent German keyword rules (`scripts/skills-taxonomy.mjs`;
  occupation-specific skills only within their sector, negated mentions skipped).
  `npm run build:skills` reads the full-text sample in `data-private/` and writes
  `data/germany/<sector>-skills.json`: each sampled posting's public `Posting_Key` with the
  rules it matched, no text. The tab joins it to the counted postings, so the page filters,
  an occupation selector and a skill-level selector all apply. A last card uses fields every
  posting has (working hours, hybrid, stated pay, days open). Add `--check` to print matched
  snippets for each rule when changing the rules.
- **Data notes** list what needs repeat collection: a fixed 90-day window, monthly
  republication, fast-moving sectors and how long postings stay open.

---

# GATI Job Demand Dashboard (shared structure)

Sector dashboards of advertised job demand in GATI's skills-mobility corridors.
Canada, the Czech Republic, Singapore and Taiwan have their own pages, cards and
dashboards in the same layout. Their data is being added (see "Adding a country").

This edition covers Germany: healthcare, hospitality, construction and logistics,
built from every posting live on the BA Jobbörse when the data was collected.

Live site: https://beta-job-demand-version.vercel.app/germany.html

The figures are job postings, not vacancies or hires, from a dated snapshot.
Each dashboard tab states the source, dates, counts, exclusions and limitations.

## Architecture

Collection and classification happen outside this repository. This repository
holds the build step that makes the data safe to publish, and the static site.

```mermaid
flowchart LR
  subgraph P["Pipeline (outside this repo)"]
    A["BA Jobbörse<br/>(Jobsuche API)"] --> B["Clean and translate<br/>ba_kaggle_pipeline.ipynb"]
    B --> C["Classify<br/>ISCO-08 occupation<br/>ISIC Rev.4 employer"]
    C --> D["Full sector CSVs<br/>with posting text"]
  end
  D --> E[("data-private/<br/>restricted, git-ignored")]
  E --> F["npm run build:data<br/>scripts/build-public-data.mjs"]
  F --> G[("data/&lt;country&gt;/&lt;sector&gt;.csv<br/>public, no text,<br/>names or links")]
  G --> H["Vercel<br/>static hosting"]
  H --> I["Browser: data-loader.js<br/>applies publication rules,<br/>dashboard.js draws charts"]
```

| Stage | Where | What happens |
| --- | --- | --- |
| Collection | Pipeline (`ba_kaggle_pipeline.ipynb`) | Every posting live on the BA Jobbörse on the collection date, through the Jobsuche API |
| Cleaning and classification | Pipeline (`jsx/` holds the employer-sector derivation scripts) | Titles translated, BA occupation (KldB 2010) coded to ISCO-08, each employer to ISIC Rev.4 |
| Build for publication | `scripts/build-public-data.mjs` | Drops posting text, company names, links and salary. Hashes job and employer IDs. Removes emails and phone numbers from titles. Pre-computes visa and job-requirement tags |
| Hosting | Vercel | Static files, no server code, no API keys |
| Publication rules | `assets/js/sectors.js` (`GATI_RULES`), used by `data-loader.js` and `landing.js` | Removes duplicates, postings with no occupation code, postings outside the sector's ISCO groups, and postings with an unclear employer sector, and counts each |
| Display | `dashboard.js`, `chart-kit.js` | Charts, maps and tables, all from aggregate counts |

Scraping and deployment are separate: a new collection only reaches the site
when its files are rebuilt with `npm run build:data` and the files in `data/`
are committed.

## Files

```
index.html                   corridor landing page, one card per active country
germany.html                 sector cards for Germany
canada.html, czech-republic.html, singapore.html, taiwan.html
                             sector cards for the other countries (same layout, data being added)
assets/geo/                  boundary files for the regional maps of the other countries
dashboard.html               dashboard shell, one per sector via ?sector=<id>
content/                     BA About & Methods and BA Indicators tabs per sector (generated)
assets/js/sectors.js         sectors, ISCO scope per sector, publication rules
assets/js/data-loader.js     loads a sector CSV, applies the rules, builds DATA
assets/js/dashboard.js       renders every tab and the data note
assets/js/landing.js         sector cards with counted postings
assets/js/requirements-extractor.js   visa and job-requirement rules
scripts/build-public-data.mjs         data-private/ to data/ (npm run build:data)
scripts/build-meta.mjs       per-sector meta.json files (npm run build:meta)
scripts/build-official.py    BA shortage, approvals and vacancy figures (npm run build:official)
scripts/build-overview.mjs   all-sectors overview for germany.html (npm run build:overview)
scripts/build-ba-monthly.py  BA monthly labour market by occupation (npm run build:ba-monthly)
scripts/skills-taxonomy.mjs, build-skills.mjs   Skills tab rules and data (npm run build:skills)
assets/js/skills.js          the Skills tab
embeds/ba-labour-market.html interactive GATI view of the BA monthly figures
scripts/build-visa-sample.py, score-visa-accuracy.py   accuracy check for the signals
assets/js/ba-extras.js       Validation comparisons and the Visa & Language tab
assets/js/overview.js        all-sectors overview on germany.html
data/official/               official BA figures used by the Validation tab
data/<country>/<sector>.csv  public files the site loads
data-private/                full pipeline files (git-ignored, never committed)
jsx/                         employer-sector derivation scripts from the pipeline
```

## Update the data

1. Put the full pipeline CSVs in `data-private/<country>/<sector>.csv`.
2. Run `npm run build:data`, then `npm run build:overview`.
3. Commit only the changed files in `data/` through a pull request. Vercel redeploys.

See `data/README.md` for exactly what the build keeps, drops and adds.

## Add a sector

1. Add the full CSV to `data-private/` and run `npm run build:data`.
2. Add one entry to `SECTORS` in `assets/js/sectors.js`, including
   `scopeIsco`: the ISCO-08 groups that count as that sector's demand
   (2-digit entries match a sub-major group, 4-digit entries one unit group).

## Local preview

```
python3 -m http.server 8000
# open http://localhost:8000/
```

The pages fetch CSVs, so they need to be served over http rather than opened
as files.

## Public vs internal view

Everyone sees the public dashboard. The GATI team can sign in for the internal
view, which adds the Validation tab and an "Internal view" badge.

- **Sign in:** the "Admin" button (top right) opens `admin.html`; enter the access token.
- **Setup (once):** in Vercel, Project → Settings → Environment Variables, add
  `GATI_ADMIN_TOKEN` with a long random value, then redeploy. Without it, nobody
  can sign in and everyone gets the public view. Changing it signs everyone out.
- **Local preview:** add `?view=admin` to the URL on localhost (no server needed);
  `?view=public` shows the public view anywhere.
- **What is internal:** the `FEATURES` list in `assets/js/access.js`. Moving a tab
  between audiences is a one-line change there.
- **Note:** this controls what the page shows, not the files in `/data`, which
  stay publicly downloadable.

## Adding a country

Every country uses the same four sectors, ISCO-08 scopes, publication rules and
dashboard. A country is defined by one entry in `COUNTRIES` and one in `REGIONS`
(`assets/js/sectors.js`), its page (`<id>.html`, built like `germany.html` with
`data-country="<id>"` on the `<html>` element) and its data folder
`data/<id>/`. Dashboards for a country open as `dashboard.html?sector=<sector>&country=<id>`.

1. Put the standardised full files in `data-private/<id>/<sector>.csv`, with
   `State` values that match the region names in `assets/geo/<id>.geojson`
   (listed in `data/<id>/README.md`).
2. Run `npm run build:data` and `node scripts/build-overview.mjs <id>`.
3. In `COUNTRIES`, set `pending: false`, fill in `source`, and add
   `staticTabs` and `weekWindow` if the country needs them.
4. Fill in the data note and hero text on `<id>.html`.

While `pending` is true, the card, the page and the dashboards exist and say the
data is being added.
