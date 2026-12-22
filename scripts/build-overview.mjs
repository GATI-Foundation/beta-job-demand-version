/* ============================================================================
   build-overview.mjs: the all-sectors overview on germany.html.

   Reads the public sector files (data/germany/*.csv), applies the same
   publication rules as the dashboards (GATI_RULES in assets/js/sectors.js:
   duplicates, unclassified, out of the sector's ISCO scope, unclear employer
   category), and writes data/germany/overview.json with aggregate counts only.
   The four BA collections do not overlap: each BA posting reference appears in
   one sector file only (checked on 15 Dec 2026 against the BA reference in each
   posting's URL), so the combined figures add the sectors together. Posting_Key
   cannot be used across files, because Job_ID restarts at BA-1 in each file.

   Usage:  npm run build:overview              (Germany)
           node scripts/build-overview.mjs canada  (any country folder under data/)
   ============================================================================ */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const COUNTRY = process.argv[2] || "germany";
const ctx = { GATI_COUNTRY_OVERRIDE: COUNTRY };
vm.runInNewContext(readFileSync(join(ROOT, "assets/js/sectors.js"), "utf8") +
  "\n;this.SECTORS = SECTORS; this.GATI_RULES = GATI_RULES;", ctx);
const { SECTORS, GATI_RULES } = ctx;

function parseCSV(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = []; let row = [], field = "", i = 0, q = false;
  const n = text.length;
  while (i < n) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i += 2; continue; } q = false; i++; continue; }
      field += c; i++; continue;
    }
    if (c === '"') { q = true; i++; continue; }
    if (c === ",") { row.push(field); field = ""; i++; continue; }
    if (c === "\r") { i++; continue; }
    if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
    field += c; i++;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const head = rows.shift() || [];
  return { head, rows: rows.filter(r => r.length > 1 || (r[0] || "").trim() !== "") };
}
const inc = (o, k, by = 1) => { if (k) o[k] = (o[k] || 0) + by; };
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);

const perSector = [];
const occ = {}, occSector = {}, state = {}, stateBySector = {}, industry = {};
let agency = 0, collected = "", postedFrom = "", postedTo = "", vacancies = 0, hasVacancies = false;

for (const s of SECTORS) {
  const { head, rows } = parseCSV(readFileSync(join(ROOT, s.csv), "utf8"));
  const ix = Object.fromEntries(head.map((h, i) => [h, i]));
  const seen = {}, kldb3 = {};
  let counted = 0;
  for (const r of rows) {
    const isco4 = parseInt(r[ix.ISCO_4], 10), isco2 = parseInt(r[ix.ISCO_2], 10);
    const catClear = GATI_RULES.catClear(r[ix.Employer_Category], r[ix.Employer_Category_Confidence_Level]);
    if (GATI_RULES.reason({ key: r[ix.Posting_Key], isco4, isco2, catClear }, s, seen)) continue;
    counted++;
    const k5 = String(r[ix.KldB_5] || "");
    if (/^\d{5}$/.test(k5)) inc(kldb3, k5.slice(0, 3));
    const sc = (r[ix.Date_Scraped] || "").slice(0, 10), dp = (r[ix.Date_Posted] || "").slice(0, 10);
    if (sc > collected) collected = sc;
    if (dp && (!postedFrom || dp < postedFrom)) postedFrom = dp;
    if (dp > postedTo) postedTo = dp;
    /* Canada: Job Bank states how many vacancies each posting is for */
    if (ix.Vacancy_Count !== undefined) { hasVacancies = true; vacancies += parseInt(r[ix.Vacancy_Count], 10) || 1; }
    const nm = `${isco4} ${r[ix.ISCO_4_name] || ""}`.trim();
    inc(occ, nm); occSector[nm] = occSector[nm] || s.id;
    const st = r[ix.State] || "";
    if (st) { inc(state, st); stateBySector[st] = stateBySector[st] || {}; inc(stateBySector[st], s.id); }
    inc(industry, r[ix.Employer_Category] || "");
    if ((r[ix.Employer_ISIC_2] || "").trim() === "78") agency++;
  }
  /* the sector's BA occupation groups (KldB 2010, 3 digits) holding at least 1% of its
     counted postings: used by scripts/build-ba-monthly.py for the BA labour-market embed */
  const groups = Object.entries(kldb3).filter(([, n]) => n / counted >= 0.01)
    .sort((a, b) => b[1] - a[1]).map(([code, n]) => ({ code, n }));
  perSector.push({ id: s.id, label: s.label, accent: s.accent, counted, kldb3: groups });
}

const distinct = perSector.reduce((a, s) => a + s.counted, 0);
const out = {
  built: new Date().toISOString().slice(0, 10),
  collected,
  postedFrom,
  postedTo,
  ...(hasVacancies ? { vacancies } : {}),
  distinct,
  sumOfSectors: perSector.reduce((a, s) => a + s.counted, 0),
  sectors: perSector,
  agencyShare: distinct ? agency / distinct : 0,
  occupations: top(occ, 15).map(([name, n]) => ({ name, n, sector: occSector[name] })),
  states: top(state, 16).map(([name, n]) => ({ name, n, bySector: stateBySector[name] })),
  industries: top(industry, 8).map(([name, n]) => ({ name, n }))
};
writeFileSync(join(ROOT, "data", COUNTRY, "overview.json"), JSON.stringify(out));
console.log(`overview.json: ${distinct.toLocaleString("en-US")} counted postings, collected ${collected}`);
