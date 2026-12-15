#!/usr/bin/env python3
"""Draw the hand-labelling sample used to measure the accuracy of the visa,
relocation and German-level tags (Visa & Language tab).

Reads the full posting text in data-private/germany/*.csv (git-ignored), draws
300 postings from those with full text, and writes:
  data-private/visa-accuracy/visa-labelling-sample.xlsx   the sheet to label (internal only)
  data/germany/visa-accuracy.json                         status shown on the dashboard

Sampling: every posting tagged as offering visa or relocation support is taken
(there are few, and precision needs them), and the rest of the 300 is a random
draw from the untagged postings. score-visa-accuracy.py weights the untagged
draw back up to the full sample when it estimates recall.

Usage:  python3 scripts/build-visa-sample.py [--size 300] [--seed 20261215]
"""
import argparse, csv, json, random, re
from pathlib import Path
import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
PRIV = ROOT / "data-private" / "germany"
OUT_X = ROOT / "data-private" / "visa-accuracy" / "visa-labelling-sample.xlsx"
OUT_J = ROOT / "data" / "germany" / "visa-accuracy.json"
SECTORS = ["healthcare", "hospitality", "construction", "logistics"]
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
PHONE = re.compile(r"(?:\+49|0049|\(?0\d{2,5}\)?)[\s/.-]?\d[\d\s/.-]{4,}\d")


def scrub(t):
    return PHONE.sub("[phone removed]", EMAIL.sub("[email removed]", t or ""))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--size", type=int, default=300)
    ap.add_argument("--seed", type=int, default=20261215)
    args = ap.parse_args()
    csv.field_size_limit(10**9)
    pool, seen = [], set()
    for sec in SECTORS:
        for r in csv.DictReader(open(PRIV / f"{sec}.csv", encoding="utf-8")):
            if not (r.get("Description") or "").strip() or r.get("Visa_Sponsorship_Flag", "") == "":
                continue
            if r["Job_ID"] in seen:
                continue
            seen.add(r["Job_ID"])
            pool.append(dict(r, _sector=sec))
    pos = [r for r in pool if r["Visa_Sponsorship_Flag"] == "True" or r["Relocation_Support_Flag"] == "True"]
    neg = [r for r in pool if r not in pos]
    rnd = random.Random(args.seed)
    take = min(len(neg), max(0, args.size - len(pos)))
    sample = pos + rnd.sample(neg, take)
    rnd.shuffle(sample)

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Label these"
    head = ["Sample ID", "Stratum", "Sector", "Job ID", "Title (German)", "Posting text",
            "Tagged: visa, permit or recognition support", "Tagged: relocation help", "Tagged: German level",
            "LABEL: visa, permit or recognition support (Yes/No)", "LABEL: relocation help (Yes/No)",
            "LABEL: German level asked for", "Labeller", "Notes"]
    ws.append(head)
    for i, r in enumerate(sample, 1):
        ws.append([f"S{i:03d}", "tagged" if r in pos else "untagged", r["_sector"], r["Job_ID"],
                   r.get("Title_DE") or r.get("Job_Title"), scrub(r["Description"])[:32000],
                   "Yes" if r["Visa_Sponsorship_Flag"] == "True" else "No",
                   "Yes" if r["Relocation_Support_Flag"] == "True" else "No",
                   r.get("German_CEFR_Level") or "None", None, None, None, None, None])
    widths = [10, 10, 13, 16, 34, 90, 16, 14, 18, 20, 18, 22, 14, 30]
    for c, w in enumerate(widths, 1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(c)].width = w
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="184C53")
        c.alignment = Alignment(wrap_text=True, vertical="center")
    for c in ("J", "K", "L"):
        ws[f"{c}1"].fill = PatternFill("solid", fgColor="B98410")
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = Alignment(wrap_text=True, vertical="top")
    ws.freeze_panes = "G2"
    yn = DataValidation(type="list", formula1='"Yes,No"', allow_blank=True)
    lv = DataValidation(type="list", formula1='"A1,A2,B1,B2,C1,C2,German required, level not stated,None"', allow_blank=True)
    ws.add_data_validation(yn); ws.add_data_validation(lv)
    n = len(sample) + 1
    yn.add(f"J2:K{n}"); lv.add(f"L2:L{n}")

    g = wb.create_sheet("How to label")
    for line in [
        "Read the posting text and fill the three LABEL columns (J, K, L). Do not look at the Tagged columns first.",
        "Visa, permit or recognition support: Yes if the employer offers help with a visa, work permit or recognition of foreign qualifications, or says international applicants are welcome with that support.",
        "Relocation help: Yes if the employer offers help with housing, moving costs or a language course.",
        "German level asked for: the CEFR level the posting asks for (A1 to C2). Read wording that implies a level as that level, e.g. 'verhandlungssicher' as C1. If German is required with no level, choose 'German required, level not stated'. If German is not mentioned, choose 'None'.",
        f"Sample: all {len(pos)} postings tagged with visa or relocation support, plus {take} drawn at random from the {len(neg)} untagged postings with full text (seed {args.seed}).",
        "When done, save the file and run: python3 scripts/score-visa-accuracy.py",
    ]:
        g.append([line])
    g.column_dimensions["A"].width = 140
    for row in g.iter_rows():
        row[0].alignment = Alignment(wrap_text=True)
    OUT_X.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUT_X)

    status = {"status": "sampled", "sample": len(sample), "drawn": "15 Dec 2026", "seed": args.seed,
              "pool": len(pool), "tagged": len(pos), "untaggedDrawn": take, "untaggedPool": len(neg),
              "labelled": 0}
    OUT_J.write_text(json.dumps(status, indent=2), encoding="utf-8")
    print(f"pool {len(pool)} postings with full text; tagged {len(pos)}; drew {take} of {len(neg)} untagged; "
          f"wrote {OUT_X.relative_to(ROOT)} and {OUT_J.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
