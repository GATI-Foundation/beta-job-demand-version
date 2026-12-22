/* ============================================================================
   SECTOR CONFIG - the ONE place you edit to add / point sectors.
   ============================================================================
   WHERE THE CSV IS LOADED: each sector's `csv` is resolved against CSV_BASE.
     1) SAME REPO (default): put clean CSVs in /data, leave CSV_BASE = "".
        Fetches e.g.  ./data/healthcare.csv
     2) RAW GITHUB URL: set CSV_BASE to a raw base and keep csv = "data/x.csv".
   Relative paths (default) resolve correctly under a /<repo>/ Pages site.
   ============================================================================ */

const CSV_BASE = ""; // "" = same-repo /data folder, or a raw.githubusercontent.com base URL

/* ---- COUNTRY LAYER --------------------------------------------------------
   Data is organised per country: data/<country>/<sector>.csv, one folder per
   country, every file in the same standardised schema as Germany's. Each
   country has its own landing page (<id>.html) built like germany.html, with
   the same four sector cards and dashboards.

   The active country resolves, in order, from the ?country= URL parameter,
   the data-country attribute on the page's <html> element, a build-script
   override, and finally Germany.

   regionWord replaces the dashboard's "state"/"states" labels for countries
   whose first-level regions are not states (Germany keeps "state").

   pending: true marks a country whose data has not been added yet. Its card
   and pages exist, and its dashboards say the data is being added instead of
   showing an error. Set it to false once data/<id>/<sector>.csv is in place,
   and fill in source (the posting source shown on every dashboard). */
const COUNTRIES = [
  { id: "germany", label: "Germany", flag: "\uD83C\uDDE9\uD83C\uDDEA", active: true, page: "germany.html",
    tagline: "BA Jobb\u00f6rse \u00b7 healthcare, hospitality, construction, logistics",
    regionNoun: "federal state", regionNounPlural: "German federal states" },
  { id: "canada", label: "Canada", flag: "\uD83C\uDDE8\uD83C\uDDE6", active: true, page: "canada.html",
    tagline: "Job Bank \u00b7 healthcare, hospitality, construction, logistics",
    source: "Job Bank (Employment and Social Development Canada)",
    regionNoun: "province", regionNounPlural: "Provinces and territories",
    regionWord: { one: "province", many: "provinces" },
    /* Job Bank gives no industry for postings taken from partner job boards
       (about 63% of all postings), so a missing employer industry does not
       remove a posting here. It shows as "Not specified" instead. */
    employerCategoryOptional: true,
    employerNote: "Most of these are postings that Job Bank takes in from partner job boards, which carry no industry.",
    collectedText: "Job Bank monthly open data files for October and November 2026",
    repeatNote: "Job Bank publishes a new file each month. Growth between months and how long postings stay open need more months, and will be added as further files are processed.",
    /* Canada sector files are cut from one national file, so each posting sits
       in one sector only and the scopes are narrower than Germany's. 3-digit
       entries match an ISCO-08 minor group. scripts/canada_jobbank_pipeline.py
       uses the same lists. */
    scopes: {
      healthcare:   [22, 32, 532],
      hospitality:  [141, 511, 512, 513, 94, 4224, 5151, 9112],
      construction: [71, 72, 74, 9312, 9313],
      logistics:    [831, 832, 833, 8342, 8343, 8344, 835, 9321, 9331, 9332, 9333, 9334, 432]
    },
    /* short labels for the sector cards; the data notes list every group */
    scopeLabels: {
      healthcare: "ISCO 22 \u00b7 32 \u00b7 532", hospitality: "ISCO 14 \u00b7 51 \u00b7 94 \u00b7 4224",
      construction: "ISCO 71 \u00b7 72 \u00b7 74 \u00b7 931", logistics: "ISCO 83 \u00b7 93 \u00b7 432"
    },
    staticTabs: function (s) {
      return [{ id: "about", label: "About & Methods", file: "content/canada-about.html" }];
    } },
  { id: "czech-republic", label: "Czech Republic", flag: "\uD83C\uDDE8\uD83C\uDDFF", active: true, pending: true, page: "czech-republic.html",
    tagline: "Healthcare, hospitality, construction, logistics",
    source: "", regionNoun: "region", regionNounPlural: "Regions (kraje)",
    regionWord: { one: "region", many: "regions" } },
  { id: "singapore", label: "Singapore", flag: "\uD83C\uDDF8\uD83C\uDDEC", active: true, pending: true, page: "singapore.html",
    tagline: "Healthcare, hospitality, construction, logistics",
    source: "", regionNoun: "region", regionNounPlural: "Regions",
    regionWord: { one: "region", many: "regions" } },
  { id: "taiwan", label: "Taiwan", flag: "\uD83C\uDDF9\uD83C\uDDFC", active: true, page: "taiwan.html",
    tagline: "Taiwanjobs \u00b7 healthcare, hospitality, construction, logistics",
    source: "Taiwanjobs (Workforce Development Agency, Ministry of Labor)",
    regionNoun: "city or county", regionNounPlural: "Cities and counties",
    regionWord: { one: "region", many: "regions" },
    /* Taiwanjobs gives the employer name but no industry. The industry is read
       from the name with fixed keyword rules, so names that match no rule show
       as "Not specified" and are still counted. */
    employerCategoryOptional: true,
    employerNote: "Taiwanjobs gives no industry. It is read from the employer name, and names that match no rule have none.",
    agencyNote: "Agencies are found from the employer name (\u4eba\u529b, \u6d3e\u9063, \u4ef2\u4ecb).",
    /* listings stay open until filled and carry their last update date, so the
       weekly chart uses the most recent 26 weeks, as for Germany */
    weekWindow: 26,
    updatedDates: true,   /* the source gives the last update date, not the first posting date */
    collectedText: "Taiwanjobs vacancy list exported on 22 December 2026",
    repeatNote: "This is one export. Growth between rounds and how long postings stay open need further exports, and will be added as they are processed.",
    /* same sector lists as Canada: one national file, one sector per posting */
    scopes: {
      healthcare:   [22, 32, 532],
      hospitality:  [141, 511, 512, 513, 94, 4224, 5151, 9112],
      construction: [71, 72, 74, 9312, 9313],
      logistics:    [831, 832, 833, 8342, 8343, 8344, 835, 9321, 9331, 9332, 9333, 9334, 432]
    },
    scopeLabels: {
      healthcare: "ISCO 22 \u00b7 32 \u00b7 532", hospitality: "ISCO 14 \u00b7 51 \u00b7 94 \u00b7 4224",
      construction: "ISCO 71 \u00b7 72 \u00b7 74 \u00b7 931", logistics: "ISCO 83 \u00b7 93 \u00b7 432"
    },
    staticTabs: function (s) {
      return [{ id: "about", label: "About & Methods", file: "content/taiwan-about.html" }];
    } },
  { id: "japan",   label: "Japan",   flag: "\uD83C\uDDEF\uD83C\uDDF5", active: false,
    tagline: "SSW &amp; TITP corridors \u00b7 coming soon" },
  { id: "gulf",    label: "Gulf States", flag: "\uD83C\uDDE6\uD83C\uDDEA", active: false,
    tagline: "GCC corridors \u00b7 coming soon" }
];
const GATI_COUNTRY = (function(){
  try {
    var q = new URLSearchParams(window.location.search).get("country");
    if (q) return q;
  } catch(e){}
  try {
    var a = document.documentElement.getAttribute("data-country");
    if (a) return a;
  } catch(e){}
  if (typeof GATI_COUNTRY_OVERRIDE !== "undefined" && GATI_COUNTRY_OVERRIDE) return GATI_COUNTRY_OVERRIDE;
  return "germany";
})();
const GATI_COUNTRY_INFO = COUNTRIES.find(function (c) { return c.id === GATI_COUNTRY; }) || COUNTRIES[0];
/* page that lists the active country's sectors, and a dashboard link that keeps the country */
function countryPage() { return GATI_COUNTRY_INFO.page || "germany.html"; }
function dashboardUrl(sectorId) {
  return "dashboard.html?sector=" + encodeURIComponent(sectorId) +
    (GATI_COUNTRY === "germany" ? "" : "&country=" + encodeURIComponent(GATI_COUNTRY));
}
if (typeof window !== "undefined"){
  window.COUNTRIES = COUNTRIES; window.GATI_COUNTRY = GATI_COUNTRY; window.GATI_COUNTRY_INFO = GATI_COUNTRY_INFO;
}

const SECTORS = [
  {
    id: "healthcare", label: "Healthcare", csv: "healthcare.csv",
    tagline: "Nurses, doctors, care & allied health",
    scope: "ISCO 22 · 32 · 53", accent: "#0F5B5A",
    /* Sector scope rule: only postings in these ISCO-08 groups count as this
       sector's demand. 2-digit entries match the sub-major group, 4-digit
       entries match a single unit group. */
    scopeIsco: [22, 32, 53],
    source: "Bundesagentur f\u00fcr Arbeit \u00b7 Jobb\u00f6rse", weekWindow: 26,
    kpiNoun: "Clinical Healthcare",
    catColumn: "Employer_Category", catLabel: "Employer Sector", catLabelPlural: "Employer Sectors",     // used in KPI/alert copy
    /* Optional narrative tabs loaded from /content at runtime. Remove to hide. */
    staticTabs: [
      { id: "about", label: "About & Methods", file: "content/healthcare-ba-about.html" },
      { id: "indicators", label: "BA Indicators", file: "content/healthcare-ba-indicators.html" },
      { id: "visa", label: "Visa & Language", file: "content/ba-visa-language.html" },
      { id: "skills", label: "Skills", file: "content/skills.html" },
      { id: "validation", label: "Validation", file: "content/validation.html" }
    ],
    icon: "M12 21s-6.7-4.35-9.2-8.06C1 10.24 1.9 6.5 5.2 5.6 7.3 5 9.3 6 12 8.7c2.7-2.7 4.7-3.7 6.8-3.1 3.3.9 4.2 4.64 2.4 7.34C18.7 16.65 12 21 12 21z"
  },
  {
    id: "hospitality", label: "Hospitality", csv: "hospitality.csv",
    tagline: "Hotels, kitchens, service & events",
    scope: "ISCO 14 · 51 · 91 · 94 · 4224", accent: "#C4880C",
    scopeIsco: [14, 51, 91, 94, 4224],   /* 4224 hotel receptionists, named in the PRD */
    source: "Bundesagentur f\u00fcr Arbeit \u00b7 Jobb\u00f6rse", weekWindow: 26, kpiNoun: "Hospitality",
    catColumn: "Employer_Category", catLabel: "Employer Sector", catLabelPlural: "Employer Sectors",
    staticTabs: [
      { id: "about", label: "About & Methods", file: "content/hospitality-ba-about.html" },
      { id: "indicators", label: "BA Indicators", file: "content/hospitality-ba-indicators.html" },
      { id: "visa", label: "Visa & Language", file: "content/ba-visa-language.html" },
      { id: "skills", label: "Skills", file: "content/skills.html" },
      { id: "validation", label: "Validation", file: "content/validation.html" }
    ],
    icon: "M4 3h16v2H4zm2 4h12l-1 13H7L6 7zm4 3v7m4-7v7"
  },
  {
    id: "construction", label: "Construction", csv: "construction.csv",
    tagline: "Skilled building trades & site labour",
    scope: "ISCO 71 · 72 · 74 · 93", accent: "#2D9B9A",
    source: "Bundesagentur f\u00fcr Arbeit \u00b7 Jobb\u00f6rse", weekWindow: 26, kpiNoun: "Construction",
    scopeIsco: [71, 72, 74, 93],
    staticTabs: [
      { id: "about", label: "About & Methods", file: "content/construction-ba-about.html" },
      { id: "indicators", label: "BA Indicators", file: "content/construction-ba-indicators.html" },
      { id: "visa", label: "Visa & Language", file: "content/ba-visa-language.html" },
      { id: "skills", label: "Skills", file: "content/skills.html" },
      { id: "validation", label: "Validation", file: "content/validation.html" }
    ],
    icon: "M3 21h18M6 21V9l6-4 6 4v12M9 21v-6h6v6"
  },
  {
    id: "logistics", label: "Logistics & Transport", csv: "logistics.csv",
    tagline: "Drivers, warehouse, dispatch & supply chain",
    scope: "ISCO 83 · 93 · 43", accent: "#3B6E8F",
    scopeIsco: [83, 93, 43],
    source: "Bundesagentur f\u00fcr Arbeit \u00b7 Jobb\u00f6rse", weekWindow: 26, kpiNoun: "Logistics",
    catColumn: "Employer_Category", catLabel: "Employer Sector", catLabelPlural: "Employer Sectors",
    staticTabs: [
      { id: "about", label: "About & Methods", file: "content/logistics-ba-about.html" },
      { id: "indicators", label: "BA Indicators", file: "content/logistics-ba-indicators.html" },
      { id: "visa", label: "Visa & Language", file: "content/ba-visa-language.html" },
      { id: "skills", label: "Skills", file: "content/skills.html" },
      { id: "validation", label: "Validation", file: "content/validation.html" }
    ],
    icon: "M3 7h11v8H3zM14 10h4l3 3v2h-7zM7 19a2 2 0 100-4 2 2 0 000 4zm10 0a2 2 0 100-4 2 2 0 000 4z"
  }
];

/* ---------------------------------------------------------------------------
   REGION (Germany) - shared map config for the Regional tab. All sectors here
   are Germany/BA Jobbörse. To add another country, add a REGION and point a
   sector at it via sector.region.
   --------------------------------------------------------------------------- */
/* Boundary files for the other countries are kept in assets/geo/ (sources in
   assets/geo/README.md). Their features carry the English region name in
   properties.name, which is also the State value the standardised CSVs use. */
function sameNames(list) { var m = {}; list.forEach(function (n) { m[n] = n; }); return m; }
const REGIONS = {
  canada: {
    label: "Canada", unit: "provinces and territories",
    center: [60, -96], zoom: 3,
    geojson: "assets/geo/canada.geojson",
    nameMap: sameNames(["Alberta","British Columbia","Manitoba","New Brunswick","Newfoundland and Labrador",
      "Northwest Territories","Nova Scotia","Nunavut","Ontario","Prince Edward Island","Quebec","Saskatchewan","Yukon"])
  },
  "czech-republic": {
    label: "Czech Republic", unit: "regions (kraje)",
    center: [49.8, 15.5], zoom: 7,
    geojson: "assets/geo/czech-republic.geojson",
    nameMap: sameNames(["Prague","Central Bohemian Region","South Bohemian Region","Plze\u0148 Region","Karlovy Vary Region",
      "\u00dast\u00ed nad Labem Region","Liberec Region","Hradec Kr\u00e1lov\u00e9 Region","Pardubice Region","Vyso\u010dina Region",
      "South Moravian Region","Olomouc Region","Zl\u00edn Region","Moravian-Silesian Region"])
  },
  singapore: {
    label: "Singapore", unit: "regions",
    center: [1.352, 103.82], zoom: 11,
    geojson: "assets/geo/singapore.geojson",
    nameMap: sameNames(["Central Region","East Region","North Region","North-East Region","West Region"])
  },
  taiwan: {
    label: "Taiwan", unit: "cities and counties",
    center: [23.7, 121.0], zoom: 7,
    geojson: "assets/geo/taiwan.geojson",
    nameMap: sameNames(["Changhua County","Chiayi City","Chiayi County","Hsinchu City","Hsinchu County","Hualien County",
      "Kaohsiung City","Keelung City","Kinmen County","Lienchiang County","Miaoli County","Nantou County","New Taipei City",
      "Penghu County","Pingtung County","Taichung City","Tainan City","Taipei City","Taitung County","Taoyuan City",
      "Yilan County","Yunlin County"])
  },
  germany: {
    label: "Germany",
    unit: "Bundesländer",
    center: [51.2, 10.4], zoom: 5,
    geojson: "https://raw.githubusercontent.com/isellsoap/deutschlandGeoJSON/main/2_bundeslaender/4_niedrig.geo.json",
    /* GeoJSON feature .properties.name (German) -> dashboard English state name */
    nameMap: {
      "Baden-Württemberg":"Baden-Württemberg","Bayern":"Bavaria","Berlin":"Berlin",
      "Brandenburg":"Brandenburg","Bremen":"Bremen","Hamburg":"Hamburg","Hessen":"Hesse",
      "Niedersachsen":"Lower Saxony","Mecklenburg-Vorpommern":"Mecklenburg-Vorpommern",
      "Nordrhein-Westfalen":"North Rhine-Westphalia","Rheinland-Pfalz":"Rhineland-Palatinate",
      "Saarland":"Saarland","Sachsen":"Saxony","Sachsen-Anhalt":"Saxony-Anhalt",
      "Schleswig-Holstein":"Schleswig-Holstein","Thüringen":"Thuringia"
    }
  }
};
function regionFor(sector) { return REGIONS[sector.region || "germany"] || REGIONS.germany; }

/* Shared employer-sector (ISIC) colour map. Unknown sectors fall back to teal. */
const ISIC_COLORS = {
  "Residential & Long-term Care":"#1A7B7A","Medical & Dental Practice":"#D4940A",
  "Other Health Services & Industry":"#2D9B9A","Hospitals & Acute Care":"#E8A820",
  "Staffing & Recruitment":"#0F5B5A","Mental Health & Rehabilitation":"#B8D9D9",
  /* hospitality (derived) */
  "Hotels & Accommodation":"#1A7B7A","Restaurants, Cafés & Bars":"#D4940A",
  "Bakeries, Butchers & Food Retail":"#E8A820","Contract & Institutional Catering":"#2D9B9A",
  "Care, Clinic & Community Kitchens":"#4AABAA","Events, Leisure & Travel":"#8A6FBF",
  "System Catering & Fast Food":"#C4626A","Independent Gastronomy & Other":"#5B7C8D",
  "Staffing Agencies & Other":"#0F5B5A",
  /* logistics (derived) */
  "Freight Forwarding & Road Transport":"#1A7B7A","Parcel, Post & Last-mile Delivery":"#D4940A",
  "Warehousing & Fulfilment":"#2D9B9A","Public & Passenger Transport":"#8A6FBF",
  "Waste & Environmental Services":"#6B8E23","Construction & Industrial Transport":"#B8860B",
  "Retail & Wholesale Distribution":"#E8A820","Removals & Courier Services":"#C4626A",
  "Other Logistics Employers":"#5B7C8D"
};

function csvUrlFor(sector) { return CSV_BASE + sector.csv; }
function getSector(id) { return SECTORS.find(function (s) { return s.id === id; }) || null; }

/* resolve each sector's CSV inside the active country's data folder */
SECTORS.forEach(function (s) {
  if (s.csv && s.csv.indexOf("/") === -1) s.csv = "data/" + GATI_COUNTRY + "/" + s.csv;
});

/* Countries other than Germany use the same four sectors and ISCO-08 scopes.
   The BA-specific parts (BA source label, the BA content tabs and the 26-week
   window for BA's long-running listings) apply to Germany only. A country can
   set its own source, staticTabs(sector) and weekWindow in COUNTRIES. */
if (GATI_COUNTRY !== "germany") {
  SECTORS.forEach(function (s) {
    s.region = GATI_COUNTRY;
    s.source = GATI_COUNTRY_INFO.source || "Job postings, data being added";
    s.staticTabs = typeof GATI_COUNTRY_INFO.staticTabs === "function" ? GATI_COUNTRY_INFO.staticTabs(s) : [];
    if (GATI_COUNTRY_INFO.scopes && GATI_COUNTRY_INFO.scopes[s.id]) {
      s.scopeIsco = GATI_COUNTRY_INFO.scopes[s.id].slice();
      s.scope = (GATI_COUNTRY_INFO.scopeLabels && GATI_COUNTRY_INFO.scopeLabels[s.id]) || "ISCO " + s.scopeIsco.join(" \u00b7 ");
    }
    if (GATI_COUNTRY_INFO.employerCategoryOptional) s.employerCategoryOptional = true;
    if (GATI_COUNTRY_INFO.weekWindow) s.weekWindow = GATI_COUNTRY_INFO.weekWindow; else delete s.weekWindow;
  });
}

/* ---------------------------------------------------------------------------
   PUBLICATION RULES - shared by the dashboard (data-loader.js) and the sector
   cards (landing.js) so both always count the same postings. Each posting is
   checked in this order and fails on the first rule it breaks:
     "duplicate"     a repeat of a Posting_Key / Job_ID already seen
     "unclassified"  no ISCO-08 occupation code
     "outOfScope"    occupation outside the sector's ISCO groups (scopeIsco)
     "unclearCat"    employer industry missing or low-confidence (skipped for
                     a country with employerCategoryOptional, whose source
                     gives no industry for part of its postings)
   Returns "" when the posting is counted.
   --------------------------------------------------------------------------- */
const GATI_RULES = {
  catClear: function (category, confidence) {
    var conf = String(confidence || "").trim().toLowerCase(), cat = String(category || "").trim();
    if (conf === "low") return false;
    return !!cat && !/^(not specified|not clear|unclear|unknown)$/i.test(cat);
  },
  inScope: function (sector, isco4, isco2) {
    var scope = (sector && sector.scopeIsco) || [];
    if (!scope.length) return true;
    /* 4-digit entries match a unit group, 3-digit a minor group, 2-digit a sub-major group */
    return scope.some(function (c) {
      return c >= 1000 ? isco4 === c : c >= 100 ? Math.floor(isco4 / 10) === c : isco2 === c;
    });
  },
  /* p = { key, isco4, isco2, catClear }, seen = {} shared across one file */
  reason: function (p, sector, seen) {
    if (p.key) { if (seen[p.key]) return "duplicate"; seen[p.key] = 1; }
    if (isNaN(p.isco4)) return "unclassified";
    if (!GATI_RULES.inScope(sector, p.isco4, p.isco2)) return "outOfScope";
    if (!p.catClear && !(sector && sector.employerCategoryOptional)) return "unclearCat";
    return "";
  }
};
if (typeof window !== "undefined") window.GATI_RULES = GATI_RULES;
