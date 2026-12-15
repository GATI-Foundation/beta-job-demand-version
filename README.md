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

---

# GATI Job Demand Dashboard (shared structure)

Sector dashboards of advertised job demand in GATI's skills-mobility corridors.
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
index.html                   corridor landing page (Germany only for now)
germany.html                 sector cards for Germany
dashboard.html               dashboard shell, one per sector via ?sector=<id>
content/                     BA About & Methods and BA Indicators tabs per sector (generated)
assets/js/sectors.js         sectors, ISCO scope per sector, publication rules
assets/js/data-loader.js     loads a sector CSV, applies the rules, builds DATA
assets/js/dashboard.js       renders every tab and the data note
assets/js/landing.js         sector cards with counted postings
assets/js/requirements-extractor.js   visa and job-requirement rules
scripts/build-public-data.mjs         data-private/ to data/ (npm run build:data)
scripts/build-meta.mjs       per-sector meta.json files (npm run build:meta)
data/<country>/<sector>.csv  public files the site loads
data-private/                full pipeline files (git-ignored, never committed)
jsx/                         employer-sector derivation scripts from the pipeline
```

## Update the data

1. Put the full pipeline CSVs in `data-private/<country>/<sector>.csv`.
2. Run `npm run build:data`.
3. Commit only the changed files in `data/` and push. Vercel redeploys.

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
