#!/usr/bin/env python3
"""Build data/official/ba-labour-market.json for the BA labour-market embed
(embeds/ba-labour-market.html, Validation tab section 6).

Source: Statistik der Bundesagentur fuer Arbeit, "Arbeitsmarkt nach Berufen
(KldB 2010) - Deutschland, West/Ost und Laender (Monatszahlen)", one file per
month, kept in data-private/official/berufe/ba-berufe-YYYYMM.xlsx:
  https://statistik.arbeitsagentur.de/Statistikdaten/Detail/YYYYMM/iiia4/berufe-heft-kldb2010/
  berufe-heft-kldb2010-dwol-0-YYYYMM-xlsx.xlsx

For Germany and each of the 16 states (sheets 1.1 and 1.4 to 1.19) it reads, per
occupation group (KldB 2010, 3 digits) and skill level: unemployed (stock),
jobseekers (stock), registered vacancies (stock) and vacancies registered over the
past 12 months (inflow, rolling annual sum), each with the value a year earlier.
The latest month is kept in full; the 12 months before it keep vacancies and
unemployed only, for the trend.

Which groups: each sector's groups holding at least 1% of its counted postings,
from data/germany/overview.json (npm run build:overview).

Usage:  python3 scripts/build-ba-monthly.py        (needs openpyxl)
"""
import json, re
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data-private" / "official" / "berufe"
OUT = ROOT / "data" / "official" / "ba-labour-market.json"
OVERVIEW = ROOT / "data" / "germany" / "overview.json"

STATE_EN = {
    "Deutschland": "Germany", "Schleswig-Holstein": "Schleswig-Holstein", "Hamburg": "Hamburg",
    "Niedersachsen": "Lower Saxony", "Bremen": "Bremen", "Nordrhein-Westfalen": "North Rhine-Westphalia",
    "Hessen": "Hesse", "Rheinland-Pfalz": "Rhineland-Palatinate", "Baden-Württemberg": "Baden-Württemberg",
    "Bayern": "Bavaria", "Saarland": "Saarland", "Berlin": "Berlin", "Brandenburg": "Brandenburg",
    "Mecklenburg-Vorpommern": "Mecklenburg-Vorpommern", "Sachsen": "Saxony", "Sachsen-Anhalt": "Saxony-Anhalt",
    "Thüringen": "Thuringia",
}
SHEETS = ["1.1"] + [f"1.{i}" for i in range(4, 20)]
LEVELS = {"Gesamt": "all", "Helfer": "H", "Fachkraft": "F", "Spezialist": "S", "Experte": "E"}
# columns in sheets 1.x
C_U, C_U_PY, C_JS, C_JS_PY, C_V, C_V_PY, C_IN, C_IN_PY = 3, 4, 7, 8, 11, 12, 15, 16


def num(v):
    if isinstance(v, (int, float)):
        return v
    return None        # "- " (nothing), "* " (suppressed), "x " (not meaningful)


def read_month(path, groups, full):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    month = None
    out = {}
    for sh in SHEETS:
        rows = list(wb[sh].iter_rows(values_only=True))
        region = re.sub(r"^\d+\s+", "", str(rows[5][0] or "").strip())
        state = STATE_EN[region]
        if month is None:
            month = rows[6][0].strftime("%Y-%m")
        cur, data = None, {}
        for r in rows[15:]:
            code = str(r[0] or "").strip()
            if code:
                cur = code if code in groups else None
            if not cur:
                continue
            lvl = LEVELS.get(str(r[2] or "").strip())
            if not lvl:
                continue
            if full:
                rec = [num(r[i]) for i in (C_U, C_U_PY, C_JS, C_JS_PY, C_V, C_V_PY, C_IN, C_IN_PY)]
            else:
                if lvl != "all":
                    continue
                rec = [num(r[C_V]), num(r[C_U])]
            data.setdefault(cur, {})[lvl] = rec
            if code and lvl == "all":
                groups[cur] = groups[cur] or str(r[1] or "").strip()
        out[state] = data
    return month, out


def main():
    ov = json.loads(OVERVIEW.read_text(encoding="utf-8"))
    groups = {}
    sectors = {}
    for s in ov["sectors"]:
        sectors[s["id"]] = {"label": s["label"], "accent": s["accent"], "counted": s["counted"],
                            "groups": [g["code"] for g in s["kldb3"]],
                            "postings": {g["code"]: g["n"] for g in s["kldb3"]}}
        for g in s["kldb3"]:
            groups[g["code"]] = ""
    files = sorted(SRC.glob("ba-berufe-*.xlsx"))
    assert files, "no monthly files"
    latest_month, latest = read_month(files[-1], groups, True)
    trend_months, trend = [], {}
    for f in files:
        m, d = read_month(f, groups, False)
        trend_months.append(m)
        for st, gd in d.items():
            for code, lv in gd.items():
                trend.setdefault(st, {}).setdefault(code, []).append(lv["all"])
    data = {
        "built": "2026-12-16",
        "source": {
            "title": "Statistik der Bundesagentur für Arbeit, Arbeitsmarkt nach Berufen (KldB 2010), Deutschland und Länder, Monatszahlen",
            "url": "https://statistik.arbeitsagentur.de/SiteGlobals/Forms/Suche/Einzelheftsuche_Formular.html?topic_f=berufe-heft-kldb2010",
            "reportMonth": latest_month,
        },
        "fields": ["unemployed", "unemployedYearAgo", "jobseekers", "jobseekersYearAgo",
                   "vacancies", "vacanciesYearAgo", "vacanciesRegistered12m", "vacanciesRegistered12mYearAgo"],
        "trendFields": ["vacancies", "unemployed"],
        "months": trend_months,
        "states": list(latest.keys()),
        "groups": groups,
        "sectors": sectors,
        "latest": latest,
        "trend": trend,
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    de = latest["Germany"]
    print(f"wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size/1024:.0f} KB): {latest_month}, months {trend_months[0]} to {trend_months[-1]}, "
          f"{len(groups)} groups, {len(latest)} regions")
    for sid, s in sectors.items():
        v = sum((de.get(c, {}).get('all') or [0]*8)[4] or 0 for c in s["groups"])
        u = sum((de.get(c, {}).get('all') or [0]*8)[0] or 0 for c in s["groups"])
        print(f"  {sid}: {len(s['groups'])} groups, Germany vacancies {v:,}, unemployed {u:,}")


if __name__ == "__main__":
    main()
