# Canada

Public sector files for Canada go here, in the same schema as `data/germany/`:
`healthcare.csv`, `hospitality.csv`, `construction.csv` and `logistics.csv`, built
with `npm run build:data` from the full files in `data-private/canada/`. Then run
`node scripts/build-overview.mjs canada` to write `overview.json` for the
Canada page.

The `State` column uses the English province or territory names of the map in
`assets/geo/canada.geojson`:

Alberta, British Columbia, Manitoba, New Brunswick, Newfoundland and Labrador, Northwest Territories, Nova Scotia, Nunavut, Ontario, Prince Edward Island, Quebec, Saskatchewan, Yukon.

When the files are in place, set `pending: false` and `source` for `canada` in
`COUNTRIES` (`assets/js/sectors.js`).
