# Taiwan

Public sector files for Taiwan, in the same schema as `data/germany/`:
`healthcare.csv`, `hospitality.csv`, `construction.csv` and `logistics.csv`.

Source: Taiwanjobs vacancy list (台灣就業通網站職缺清單), Workforce Development
Agency, Ministry of Labor, open data dataset A17000000J-030144
(https://data.gov.tw/dataset/44062, API description at
https://apiservice.mol.gov.tw/OdService/openapi/OAS.html), Open Government Data
License, version 1.0. Export of 22 December 2026.

To rebuild:

```
python3 scripts/taiwan_jobs_pipeline.py taiwan_jobs_2026-12-22.json --ref <reference folder> --out data-private/taiwan
node scripts/build-public-data.mjs taiwan
node scripts/build-overview.mjs taiwan
```

The reference folder is filled on first use: the Jobooks standard occupation
pages (`jobooks/`), the Ministry of Labor table between the Taiwan Standard
Occupational Classification (6th revision) and ISCO-08 (`soc6_isco08.pdf`), and
the ILO ISCO-08 structure (`isco08_en.xlsx`). The script header lists the
addresses.

Columns that exist only for Taiwan: `TW_Common_Occupation`, `TW_SOC_6`,
`Vacancy_Count`, `Salary_Min_Monthly_TWD`, `Salary_Max_Monthly_TWD`,
`Salary_Type`, `Application_Deadline`, `Education`, `Experience`. Columns that
exist only for Germany are left empty.

The `State` column uses the English city and county names of the map in
`assets/geo/taiwan.geojson`.
