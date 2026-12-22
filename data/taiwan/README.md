# Taiwan

Public sector files for Taiwan go here, in the same schema as `data/germany/`:
`healthcare.csv`, `hospitality.csv`, `construction.csv` and `logistics.csv`, built
with `npm run build:data` from the full files in `data-private/taiwan/`. Then run
`node scripts/build-overview.mjs taiwan` to write `overview.json` for the
Taiwan page.

The `State` column uses the English city or county names of the map in
`assets/geo/taiwan.geojson`:

Changhua County, Chiayi City, Chiayi County, Hsinchu City, Hsinchu County, Hualien County, Kaohsiung City, Keelung City, Kinmen County, Lienchiang County, Miaoli County, Nantou County, New Taipei City, Penghu County, Pingtung County, Taichung City, Tainan City, Taipei City, Taitung County, Taoyuan City, Yilan County, Yunlin County.

When the files are in place, set `pending: false` and `source` for `taiwan` in
`COUNTRIES` (`assets/js/sectors.js`).
