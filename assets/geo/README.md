# Boundary files for the regional maps

Each file holds one feature per first-level region, with the English name in
`properties.name`. That name is the `State` value the standardised sector CSVs
use for that country, so the map and the data match without a lookup. The
original name from the source is kept in `properties.name_source`.

Shapes are simplified for the web (coordinates rounded to four decimals).

| File | Regions | Source | Licence |
|---|---|---|---|
| `canada.geojson` | 13 provinces and territories | click_that_hood (Code for America), `public/data/canada.geojson` | MIT |
| `czech-republic.geojson` | 14 regions (kraje) | geoBoundaries gbOpen CZE ADM1, from the Czech Office for Surveying (ČÚZK), 2021 | CC BY 4.0 |
| `singapore.geojson` | 5 regions | geoBoundaries gbOpen SGP ADM1, from the Urban Redevelopment Authority master plan 2014 | Open Data Commons ODbL 1.0 |
| `taiwan.geojson` | 22 cities and counties | click_that_hood (Code for America), `public/data/taiwan.geojson` | MIT |

Name changes from the sources: Yukon Territory is named Yukon. Taoyuan County is
named Taoyuan City (upgraded in 2014). Czech and Singapore region names are given
in English. Germany's map is loaded from deutschlandGeoJSON (see `sectors.js`).
