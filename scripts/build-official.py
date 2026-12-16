#!/usr/bin/env python3
"""Build data/official/ba-official-2025.json from BA (Bundesagentur fuer Arbeit)
statistics, for the Validation tab.

Inputs (kept out of git in data-private/official/, both are public BA downloads):
  ba-shortage-2025-laender.xlsx  Fachkraefteengpassanalyse 2025, Laenderergebnisse
      https://statistik.arbeitsagentur.de/Statistikdaten/Detail/202512/arbeitsmarktberichte/
      fachkraefte-engpassanalyse/fachkraefte-engpassanalyse-dl-0-202512-zip.zip
  ba-approvals-2025.xlsx         Zustimmungen und Ablehnungen zur Arbeitsaufnahme von
      Drittstaatsangehoerigen, Berichtsjahr 2025
      https://statistik.arbeitsagentur.de/Statistikdaten/Detail/202512/iiia6/ae-aezu/
      aezu-dlkrd-0-202512-xlsx.xlsx
Also reads the BA vacancy stock (June 2026) per ISCO-4 occupation from the
"Persistently hard-to-fill occupations" table in content/<sector>-ba-indicators.html.

Usage:  python3 scripts/build-official.py      (needs openpyxl)
"""
import json, os, re, html
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data-private" / "official"
OUT = ROOT / "data" / "official" / "ba-official-2025.json"

# BA analyses some states together. Dashboard state names are English.
GROUPS = [
    ("Schleswig-Holstein / Hamburg", ["Schleswig-Holstein", "Hamburg"]),
    ("Mecklenburg-Vorpommern", ["Mecklenburg-Vorpommern"]),
    ("Niedersachsen / Bremen", ["Lower Saxony", "Bremen"]),
    ("Nordrhein-Westfalen", ["North Rhine-Westphalia"]),
    ("Hessen", ["Hesse"]),
    ("Rheinland-Pfalz / Saarland", ["Rhineland-Palatinate", "Saarland"]),
    ("Baden-Württemberg", ["Baden-Württemberg"]),
    ("Bayern", ["Bavaria"]),
    ("Brandenburg / Berlin", ["Brandenburg", "Berlin"]),
    ("Sachsen-Anhalt", ["Saxony-Anhalt"]),
    ("Thüringen", ["Thuringia"]),
    ("Sachsen", ["Saxony"]),
]
LAND_EN = {
    "Schleswig-Holstein": "Schleswig-Holstein", "Hamburg": "Hamburg", "Niedersachsen": "Lower Saxony",
    "Bremen": "Bremen", "Nordrhein-Westfalen": "North Rhine-Westphalia", "Hessen": "Hesse",
    "Rheinland-Pfalz": "Rhineland-Palatinate", "Baden-Württemberg": "Baden-Württemberg",
    "Bayern": "Bavaria", "Saarland": "Saarland", "Berlin": "Berlin", "Brandenburg": "Brandenburg",
    "Mecklenburg-Vorpommern": "Mecklenburg-Vorpommern", "Sachsen": "Saxony",
    "Sachsen-Anhalt": "Saxony-Anhalt", "Thüringen": "Thuringia",
}
# KldB skill level digit (5th digit) -> shortage sheet
LEVEL_SHEETS = {"2": "Fachkräfte", "3": "Spezialisten", "4": "Experten"}


def num(v):
    if v is None or v == "" or isinstance(v, str) and not re.match(r"^-?\d+([.,]\d+)?$", v.strip()):
        return None
    return float(str(v).replace(",", "."))


def shortage():
    wb = openpyxl.load_workbook(SRC / "ba-shortage-2025-laender.xlsx", read_only=True, data_only=True)
    names = [g[0] for g in GROUPS]
    out = {}
    for lvl, sheet in LEVEL_SHEETS.items():
        rows = list(wb[sheet].iter_rows(values_only=True))
        head = next(r for r in rows if r and r[2] == "Deutschland")
        cols = {str(c).strip(): i for i, c in enumerate(head) if c}
        assert all(n in cols for n in names), (sheet, head)
        table = {}
        for r in rows:
            code = str(r[1] or "").strip() if r else ""
            if code == "Pfl":          # BA reports nursing and elder care together by state
                code = "Pfl"
            elif not re.match(r"^\d{3}$", code):
                continue
            table[code] = {"name": ("Pflegeberufe (nursing and elder care)" if code == "Pfl" else str(r[0]).split(" ", 1)[1].strip()),
                           "de": num(r[cols["Deutschland"]]),
                           "groups": [num(r[cols[n]]) for n in names]}
        out[lvl] = table
    return {"groups": [{"name": g, "states": s} for g, s in GROUPS], "byLevel": out,
            "threshold": 2.0, "watch": 1.5,
            # In the state results BA reports these groups together as "Pflegeberufe"
            "alias": {"813": "Pfl", "821": "Pfl"}}


def approvals():
    wb = openpyxl.load_workbook(SRC / "ba-approvals-2025.xlsx", read_only=True, data_only=True)
    # Sheet 1: regions. Columns: code, name, Zustimmungen 2021..2025 (col 6 = 2025)
    by_state, total, in_states = {}, None, False
    for r in wb["1"].iter_rows(values_only=True):
        if total is None and r[0] and str(r[0]).startswith("Deutschland") and isinstance(r[6], (int, float)):
            total = int(r[6])
        if r[0] == "nach Bundesländern":
            in_states = True; continue
        if in_states:
            if r[0] and str(r[0]).startswith("nach "):
                break
            nm = (r[1] or "").strip()
            if nm in LAND_EN:
                by_state[LAND_EN[nm]] = int(r[6])
    # Sheet 7: WZ 2008 divisions, name in column B as "86 Gesundheitswesen"
    by_wz = {}
    for r in wb["7"].iter_rows(values_only=True):
        m = re.match(r"^(\d{2})\s+(.*)$", str(r[1] or "").strip())
        if m and isinstance(r[6], (int, float)):
            by_wz[m.group(1)] = {"name": m.group(2).strip(), "n": int(r[6])}
    # Sheet 8: KldB 2010 occupation groups (3 digits)
    by_kldb = {}
    for r in wb["8"].iter_rows(values_only=True):
        code = str(r[0] or "").strip()
        if re.match(r"^\d{3}$", code) and isinstance(r[6], (int, float)):
            by_kldb[code] = {"name": str(r[1] or "").strip(), "n": int(r[6])}
    assert total and len(by_state) == 16 and by_kldb and by_wz
    return {"year": 2025, "total": total, "byState": by_state, "byWz2": by_wz, "byKldb3": by_kldb}


def vacancy_stock():
    out = {}
    for f in sorted((ROOT / "content").glob("*-ba-indicators.html")):
        sector = f.name.split("-")[0]
        t = f.read_text(encoding="utf-8")
        table = t.split("Persistently hard-to-fill", 1)[1].split("</table>", 1)[0]
        rows = {}
        for tr in re.findall(r"<tr>(.*?)</tr>", table, flags=re.S):
            cells = [html.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<td>(.*?)</td>", tr, flags=re.S)]
            if len(cells) >= 3 and re.match(r"^\d{4}$", cells[0]):
                stock = num(cells[2].replace(",", ""))
                if stock is not None:
                    rows[cells[0]] = {"name": cells[1], "n": int(stock)}
        out[sector] = rows
    return out


def main():
    data = {
        "built": "2026-12-15",
        "sources": {
            "shortage": {"title": "BA Fachkräfteengpassanalyse 2025, results by state (Länderergebnisse)",
                         "published": "May 2026",
                         "url": "https://statistik.arbeitsagentur.de/DE/Statischer-Content/Statistiken/Themen-im-Fokus/Fachkraeftebedarf/Fachkraefteengpassanalyse/Fachkraefteengpassanalyse.html"},
            "approvals": {"title": "BA approvals (Zustimmungen) for employment of third-country nationals, 2025",
                          "published": "February 2026",
                          "url": "https://statistik.arbeitsagentur.de/DE/Navigation/Statistiken/Fachstatistiken/Beschaeftigung/Migration-Beschaeftigung-Arbeitsmarktzulassung/Migration-Beschaeftigung-Arbeitsmarktzulassung-Nav.html"},
            "vacancies": {"title": "BA registered vacancy stock, June 2026 (BA Indicators tab)", "published": "June 2026"},
        },
        "shortage": shortage(),
        "approvals": approvals(),
        "vacancyStock": vacancy_stock(),
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    a = data["approvals"]
    print(f"wrote {OUT.relative_to(ROOT)}: {len(data['shortage']['byLevel']['2'])} shortage groups, "
          f"{a['total']:,} approvals, {len(a['byKldb3'])} KldB groups, {len(a['byWz2'])} WZ divisions, "
          f"vacancy stock for {', '.join(f'{k} ({len(v)})' for k, v in data['vacancyStock'].items())}; "
          f"{OUT.stat().st_size/1024:.0f} KB")


if __name__ == "__main__":
    main()
