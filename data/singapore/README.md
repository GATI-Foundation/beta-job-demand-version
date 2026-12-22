# Singapore

Public sector files for Singapore go here, in the same schema as `data/germany/`:
`healthcare.csv`, `hospitality.csv`, `construction.csv` and `logistics.csv`, built
with `npm run build:data` from the full files in `data-private/singapore/`. Then run
`node scripts/build-overview.mjs singapore` to write `overview.json` for the
Singapore page.

The `State` column uses the English region names of the map in
`assets/geo/singapore.geojson`:

Central Region, East Region, North Region, North-East Region, West Region.

When the files are in place, set `pending: false` and `source` for `singapore` in
`COUNTRIES` (`assets/js/sectors.js`).
