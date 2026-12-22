# data/: public sector files

These are the files the public dashboard loads, one per sector, under
`data/<country>/<sector>.csv`. Germany is live. Canada, the Czech Republic,
Singapore and Taiwan have folders with a README naming the expected files and
region names. They are built by `npm run build:data` and
carry no posting text, links, employer names or contact details.

## Where the full files go

The full pipeline output (`ba_kaggle_pipeline.ipynb`, cell 11), with company
names, links and any posting text, is restricted data. Keep it in `data-private/<country>/<sector>.csv`.
That folder is git-ignored and is never committed or deployed.

```
data-private/germany/healthcare.csv   full pipeline output (restricted)
        │  npm run build:data
        ▼
data/germany/healthcare.csv           public file the dashboard loads
```

## What the build does

| Source column | Public file |
| --- | --- |
| `Company_Name` | replaced by `Employer_Key`, a one-way hash used only to count distinct employers |
| `Job_ID` | replaced by `Posting_Key`, a one-way hash used to remove duplicates |
| `Description`, `Requirements`, `Benefits` | dropped, after the visa and job-requirement rules run on them |
| `Job_URL`, `Salary` (free text) | dropped |
| `Job_Title`, `Title_DE` | kept, with email addresses and phone numbers removed |
| BA extras (`KldB_5`, `Skill_Level`, `In_ISCO_Scope`, `PLZ`, `Days_Open`, `Salary_Min_Monthly_EUR`, `Salary_Max_Monthly_EUR`, `Posting_Source`, `Core_Employer_Type`, `German_CEFR_Level`, `Visa_Sponsorship_Flag`, `Relocation_Support_Flag`, `BA_Hard_To_Fill_Flag`) | kept unchanged |
| (new) `Visa_Tags`, `Job_Tags` | rule results, `\|`-separated, read by the Qualifications and Visa tabs |

Coded columns (`ISCO_*`, `State`, `City`, `Employer_Category`, `Employer_ISIC_*`,
`Date_Posted`, `Date_Scraped`, `Employment_type`, `Work_Type`, `Employer_Type_Raw`
and the confidence and source columns) pass through unchanged.

After replacing a file in `data-private/`, run `npm run build:data` and commit
only the changed files under `data/`.
