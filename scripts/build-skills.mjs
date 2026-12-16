/* ============================================================================
   build-skills.mjs: data for the Skills tab.

   Reads the full posting text, which BA's pipeline collected for a random
   sample of postings (data-private/germany/<sector>.csv, git-ignored), applies
   the rules in scripts/skills-taxonomy.mjs to title + description, and writes
   data/germany/<sector>-skills.json with, for every sampled posting, its public
   Posting_Key (the same one-way hash as build-public-data.mjs) and the numbers of
   the rules it matched. No text is published. The dashboard joins these keys to
   the counted postings, so the publication rules and the page filters apply.

   Usage:  npm run build:skills            (add --check to print matched snippets)
   ============================================================================ */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import vm from "node:vm";
import { CATEGORIES, RULES } from "./skills-taxonomy.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const ctx = {};
vm.runInNewContext(readFileSync(join(ROOT, "assets/js/sectors.js"), "utf8") + "\n;this.SECTORS = SECTORS;", ctx);

function key(prefix, v) {                          /* same as build-public-data.mjs */
  const s = String(v || "").trim().toLowerCase().replace(/\s+/g, " ");
  return s ? prefix + createHash("sha256").update(s).digest("hex").slice(0, 12) : "";
}
function parseCSV(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = []; let row = [], field = "", i = 0, q = false; const n = text.length;
  while (i < n) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { field += '"'; i += 2; continue; } q = false; i++; continue; } field += c; i++; continue; }
    if (c === '"') { q = true; i++; continue; }
    if (c === ",") { row.push(field); field = ""; i++; continue; }
    if (c === "\r") { i++; continue; }
    if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
    field += c; i++;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const head = rows.shift() || [];
  return { head, rows };
}

const compiled = RULES.map(([id, label, cat, sectors, pattern, flags]) =>
  ({ id, label, cat, sectors, re: new RegExp(pattern, (flags || "iu") + "g") }));
/* A mention right after "kein", "keine", "ohne" or "nicht" ("Kein Wochenend-, Nacht- oder
   Bereitschaftsdienst", "keine Zeitarbeit") does not count. The first mention that is not
   negated is the one used. */
const NEG = /(?:^|[^\p{L}])(?:kein|keine|keinen|keiner|ohne|nicht)(?![\p{L}])/iu;
function negated(before) {
  /* only the clause the mention sits in: cut at the last full stop, bullet or list dash */
  const cut = before.split(/[.;:\n•✓✔]|\s-\s|\*\s/u).pop();
  return cut.length <= 40 && NEG.test(cut);
}
function firstMatch(re, text) {
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(text))) {
    if (!negated(text.slice(Math.max(0, m.index - 60), m.index))) return m;
    if (m[0].length === 0) re.lastIndex++;
  }
  return null;
}

for (const s of ctx.SECTORS) {
  const file = join(ROOT, s.csv.replace(/^data\//, "data-private/"));
  const { head, rows } = parseCSV(readFileSync(file, "utf8"));
  const ix = Object.fromEntries(head.map((h, i) => [h, i]));
  const rules = compiled.filter(r => r.sectors === "all" || r.sectors.includes(s.id));
  const postings = {}, hits = new Map(rules.map(r => [r.id, 0])), examples = {};
  let sampled = 0;
  for (const r of rows) {
    const desc = (r[ix.Description] || "").trim();
    if (!desc) continue;
    sampled++;
    const text = `${r[ix.Title_DE] || ""}\n${desc}`;
    const ids = [];
    rules.forEach(rule => {
      const m = firstMatch(rule.re, text);
      if (!m) return;
      ids.push(compiled.indexOf(rule));
      hits.set(rule.id, hits.get(rule.id) + 1);
      if (CHECK && (examples[rule.id] || []).length < 3) {
        const a = Math.max(0, m.index - 40), b = Math.min(text.length, m.index + m[0].length + 40);
        (examples[rule.id] = examples[rule.id] || []).push(text.slice(a, b).replace(/\s+/g, " "));
      }
    });
    postings[key("p", r[ix.Job_ID])] = ids;
  }
  const out = {
    built: new Date().toISOString().slice(0, 10),
    sector: s.id,
    sampled,
    categories: CATEGORIES,
    rules: compiled.map(r => ({ id: r.id, label: r.label, cat: r.cat, inSector: r.sectors === "all" || r.sectors.includes(s.id) })),
    postings
  };
  const dest = join(ROOT, "data/germany", `${s.id}-skills.json`);
  writeFileSync(dest, JSON.stringify(out));
  const top = [...hits.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([id, n]) => `${id} ${Math.round(n / sampled * 100)}%`).join(", ");
  console.log(`${s.id}: ${sampled} postings with full text, ${rules.length} rules. Top: ${top}`);
  if (CHECK) for (const [id, ex] of Object.entries(examples)) console.log(`  [${id}] ${ex.map(e => "…" + e + "…").join("  |  ")}`);
}
