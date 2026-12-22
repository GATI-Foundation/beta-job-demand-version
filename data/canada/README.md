# Canada

Public sector files for Canada, in the same schema as `data/germany/`:
`healthcare.csv`, `hospitality.csv`, `construction.csv` and `logistics.csv`.

Source: Job Bank open data from Employment and Social Development Canada,
"All job postings" for October and November 2026
(https://open.canada.ca/data/en/dataset/ea639e28-c0fc-48bf-b5dd-b8899bd43072),
Open Government Licence, Canada.

To rebuild:

```
python3 scripts/canada_jobbank_pipeline.py <oct file> <nov file> --ref <reference folder> --out data-private/canada
node scripts/build-public-data.mjs canada
node scripts/build-overview.mjs canada
```

The reference folder holds the three Statistics Canada tables the pipeline
reads: the NOC 2011 to ISCO-08 concordance page saved as `noc2011_isco08.html`,
the NOC 2016 to NOC 2021 correspondence as `noc2016_noc2021.csv`, and the NAICS
Canada 2022 to ISIC Rev.4 concordance as `naics2022_isic4.csv`. The script header
lists the download addresses.

Columns that exist only for Canada: `NOC_2021`, `NOC_2016`, `Vacancy_Count`,
`Salary_Min_Monthly_CAD`, `Salary_Max_Monthly_CAD`, `Official_Language`,
`Education`, `Experience`. Columns that exist only for Germany (KldB, German
language level, visa and relocation flags, BA hard-to-fill flag, euro salary)
are left empty.

The `State` column uses the English province or territory names of the map in
`assets/geo/canada.geojson`.
