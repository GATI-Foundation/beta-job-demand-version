# Czech Republic

Public sector files for Czech Republic go here, in the same schema as `data/germany/`:
`healthcare.csv`, `hospitality.csv`, `construction.csv` and `logistics.csv`, built
with `npm run build:data` from the full files in `data-private/czech-republic/`. Then run
`node scripts/build-overview.mjs czech-republic` to write `overview.json` for the
Czech Republic page.

The `State` column uses the English region (kraj) names of the map in
`assets/geo/czech-republic.geojson`:

Central Bohemian Region, Hradec Králové Region, Karlovy Vary Region, Liberec Region, Moravian-Silesian Region, Olomouc Region, Pardubice Region, Plzeň Region, Prague, South Bohemian Region, South Moravian Region, Vysočina Region, Zlín Region, Ústí nad Labem Region.

When the files are in place, set `pending: false` and `source` for `czech-republic` in
`COUNTRIES` (`assets/js/sectors.js`).
