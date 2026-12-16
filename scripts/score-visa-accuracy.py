#!/usr/bin/env python3
"""Score the hand-labelled sample and publish the accuracy of the visa,
relocation and German-level tags.

Reads data-private/visa-accuracy/visa-labelling-sample.xlsx (filled in by hand)
and data/germany/visa-accuracy.json (written when the sample was drawn), and
rewrites the JSON with the measured figures. The dashboard shows them on the
Visa & Language tab.

Recall weights the untagged postings back up: they were drawn at random, so each
one stands for untaggedPool / untaggedDrawn untagged postings.

Usage:  python3 scripts/score-visa-accuracy.py [--min 200]
"""
import argparse, json, datetime
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SHEET = ROOT / "data-private" / "visa-accuracy" / "visa-labelling-sample.xlsx"
OUT_J = ROOT / "data" / "germany" / "visa-accuracy.json"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--min", type=int, default=200, help="labelled postings needed before publishing")
    args = ap.parse_args()
    meta = json.loads(OUT_J.read_text(encoding="utf-8"))
    w_neg = meta["untaggedPool"] / max(1, meta["untaggedDrawn"])
    ws = openpyxl.load_workbook(SHEET, data_only=True)["Label these"]
    rows = list(ws.iter_rows(min_row=2, values_only=True))
    lab = [r for r in rows if r[9] in ("Yes", "No") and r[10] in ("Yes", "No") and r[11]]
    if len(lab) < args.min:
        print(f"{len(lab)} postings labelled, {args.min} needed. Nothing published.")
        return

    def pr(pred_col, label_col, label):
        tp = fp = fn = 0.0
        for r in lab:
            w = 1.0 if r[1] == "tagged" else w_neg
            p, t = r[pred_col] == "Yes", r[label_col] == "Yes"
            tp += w * (p and t); fp += w * (p and not t); fn += w * (t and not p)
        return {"label": label, "precision": tp / (tp + fp) if tp + fp else 0.0,
                "recall": tp / (tp + fn) if tp + fn else 0.0}

    def norm(v):
        v = str(v or "None").strip()
        return v.split(" ")[0] if v[:2] in ("A1", "A2", "B1", "B2", "C1", "C2") else v
    agree = sum(norm(r[8]) == norm(r[11]) for r in lab) / len(lab)
    meta.update({"status": "measured", "labelled": len(lab),
                 "labelledOn": datetime.date.today().strftime("%-d %b %Y"),
                 "signals": [pr(6, 9, "Visa, permit or recognition support"), pr(7, 10, "Relocation help")],
                 "germanLevelAgreement": agree})
    OUT_J.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(json.dumps(meta, indent=2))


if __name__ == "__main__":
    main()
