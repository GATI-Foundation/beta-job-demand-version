/* ============================================================================
   skills-taxonomy.mjs: the rules the Skills tab uses to read skills and job
   conditions from German posting text. One rule per item:
     [id, English label, category, sectors ("all" or a list), pattern, flags]
   Patterns are matched against the posting's full text (title + description).
   Flags default to "iu" (case-insensitive, Unicode). Acronyms that are also
   ordinary words (SAP, SPS, MAG, WIG, MDE...) are matched case-sensitively.
   Rules are deliberately transparent so the hand-labelled sample can check
   them; extend them here, then run npm run build:skills.
   ============================================================================ */

const L = "[\\p{L}]";                       // a letter, umlauts included
const W = s => `(?<!${L})(?:${s})(?!${L})`;   // whole word(s)
const P = s => `(?<!${L})(?:${s})`;           // word start (stems)

export const CATEGORIES = [
  { id: "qual",    label: "Qualifications and licences", kind: "skill", color: "#0F5B5A" },
  { id: "tech",    label: "Occupational skills",         kind: "skill", color: "#1A7B7A" },
  { id: "digital", label: "Digital skills",              kind: "skill", color: "#3B6E8F" },
  { id: "lang",    label: "Languages",                   kind: "skill", color: "#5B7C8D" },
  { id: "soft",    label: "Personal skills",             kind: "skill", color: "#C98A0B" },
  { id: "exp",     label: "Experience and entry",        kind: "skill", color: "#8F6207" },
  { id: "time",    label: "Working time",                kind: "cond",  color: "#0F5B5A" },
  { id: "contract",label: "Contract",                    kind: "cond",  color: "#3B6E8F" },
  { id: "pay",     label: "Pay",                         kind: "cond",  color: "#C98A0B" },
  { id: "benefit", label: "Benefits and support",        kind: "cond",  color: "#1A7B7A" },
];

const H = ["healthcare"], HO = ["hospitality"], C = ["construction"], LG = ["logistics"];

export const RULES = [
  /* ---------------- qualifications and licences ---------------- */
  ["q_vocational", "Completed vocational training", "qual", "all", P("abgeschlossene[nr]?\\s+(?:Berufs)?ausbildung|abgeschlossene[nr]?\\s+(?:\\S+\\s+){0,2}Ausbildung|Ausbildung\\s+(?:als|zum|zur)\\s|ausgebildete[rn]?\\s|Berufsabschluss")],
  ["q_degree", "University degree", "qual", "all", P("abgeschlossene[sn]?\\s+(?:\\S+\\s+)?(?:Hochschul|Fachhochschul|Universitäts)?[Ss]tudium|Hochschulabschluss|(?:Hochschul|Fachhochschul)?[Ss]tudium\\s+(?:der|im|in|des|als)\\s|Bachelor|Master(?!card)|Diplom")],
  ["q_exam", "State examination or recognised title", "qual", "all", P("examiniert|staatlich\\s+anerkannt|staatliche[nr]?\\s+(?:Anerkennung|Prüfung)|Examen")],
  ["q_approb", "Licence to practise (Approbation)", "qual", H, P("Approbation")],
  ["q_recog", "Recognition of foreign qualification", "qual", "all", P("Berufsanerkennung|Anerkennungsverfahren|Anerkennung\\s+(?:Ihres|Deines|deines|ihres|des|der|eines|ausländ)|anerkannte[nr]?\\s+(?:Berufs)?abschluss")],
  ["q_master", "Master craftsperson or technician", "qual", ["construction", "logistics"], W("Meister(?:in|brief|prüfung|titel)?|Techniker(?:in)?|staatlich\\s+geprüfte[rn]?\\s+Techniker")],
  ["q_licence", "Driving licence (any class)", "qual", "all", P("Führerschein|Fahrerlaubnis")],
  ["q_truck", "Truck licence (class C or CE)", "qual", ["logistics", "construction"], P("(?:Klasse|Führerschein(?:klasse)?|Fahrerlaubnis(?:klasse)?)\\s*C1?E?(?![\\p{L}\\d])|LKW-?Führerschein|C/CE|CE-Führerschein")],
  ["q_code95", "Professional driver qualification (Code 95)", "qual", LG, P("Schlüsselzahl\\s*95|Module?\\s*95|Berufskraftfahrerqualifikation|BKrFQG|Fahrerkarte|Weiterbildung\\s+nach\\s+BKrFQG")],
  ["q_forklift", "Forklift licence", "qual", ["logistics", "construction"], P("Stapler(?:schein|führerschein|fahrausweis)|Flurförderzeug|Gabelstapler")],
  ["q_adr", "Hazardous goods (ADR)", "qual", ["logistics", "construction"], "(?<![\\p{L}])(?:ADR|Gefahrgut)", "u"],
  ["q_weldcert", "Welding certificate", "qual", C, P("Schweißer(?:prüfung|schein|zertifikat|pass)|Schweißschein|ISO\\s*9606")],
  ["q_electrician", "Qualified electrician (Elektrofachkraft)", "qual", C, "(?<![\\p{L}])(?:Elektrofachkraft|EFK)(?![\\p{L}])", "u"],
  ["q_hygiene", "Hygiene or health certificate", "qual", ["hospitality", "healthcare"], P("HACCP|Gesundheitszeugnis|Infektionsschutz|Hygieneschulung|Belehrung\\s+nach")],
  ["q_measles", "Proof of measles immunity", "qual", H, P("Masern")],

  /* ---------------- occupational skills: healthcare ---------------- */
  ["h_basic", "Basic care (Grundpflege)", "tech", H, P("Grundpflege")],
  ["h_treat", "Treatment care (Behandlungspflege)", "tech", H, P("Behandlungspflege")],
  ["h_wound", "Wound care", "tech", H, P("Wund(?:versorgung|management|expert|pflege|behandlung)")],
  ["h_doc", "Care documentation", "tech", H, P("(?:Pflege)?dokumentation|dokumentieren")],
  ["h_med", "Medication", "tech", H, P("Medikament|Arzneimittel|Medikation")],
  ["h_icu", "Intensive care", "tech", H, P("Intensiv(?:pflege|station|medizin|therapie)")],
  ["h_or", "Operating theatre and anaesthesia", "tech", H, P("Operationssaal|OP-(?:Saal|Pflege|Bereich|Team|Assistenz)|Anästhesie|Operationstechnische")],
  ["h_dementia", "Dementia care", "tech", H, P("Demenz|dementiell|demenziell")],
  ["h_palliative", "Palliative and hospice care", "tech", H, P("Palliativ|Hospiz")],
  ["h_blood", "Blood sampling", "tech", H, P("Blutentnahme|Blut\\s+abnehmen|Blutabnahme")],
  ["h_billing", "Medical billing (GOÄ, EBM, BEMA)", "tech", H, "(?<![\\p{L}])(?:Abrechnung|GOÄ|EBM|BEMA|GOZ)(?![\\p{L}])", "u"],
  ["h_reception", "Patient reception and appointments", "tech", H, P("Empfang|Terminvergabe|Terminvereinbarung|Terminplanung|Patientenaufnahme|Patientenanmeldung")],
  ["h_physio", "Physiotherapy techniques", "tech", H, P("Manuelle\\s+Therapie|Lymphdrainage|Krankengymnastik|Bobath|PNF|KG-Gerät")],
  ["h_assist", "Assisting during treatment", "tech", H, P("Assistenz\\s+bei|assistieren|Stuhlassistenz|Behandlungsassistenz")],

  /* ---------------- occupational skills: hospitality ---------------- */
  ["o_cook", "Food preparation and cooking", "tech", HO, P("Zubereitung|zubereiten|Kochkenntnisse|kochen(?![\\p{L}])|Speisenzubereitung")],
  ["o_alacarte", "À la carte cooking", "tech", HO, "(?:à|a)\\s+la\\s+carte"],
  ["o_mise", "Mise en place", "tech", HO, "mise\\s*en\\s*place"],
  ["o_prep", "Kitchen prep and dishwashing", "tech", HO, P("Spül(?:küche|en|dienst|bereich)|Vorbereitungsarbeiten|Vorbereitung\\s+(?:von|der)\\s+Speisen")],
  ["o_service", "Guest service", "tech", HO, P("Gäste(?:betreuung|service)|Bedienung|bedienen|Servicekraft|Service(?:bereich|team)|Restaurantservice")],
  ["o_bar", "Bar and barista", "tech", HO, P("Barista|Cocktail|Bar(?:keeper|tender|bereich|service)")],
  ["o_frontdesk", "Front desk and reservations", "tech", HO, P("Rezeption|Front\\s*Office|Check-?in|Reservierung")],
  ["o_housekeep", "Housekeeping", "tech", HO, P("Housekeeping|Zimmerreinigung|Etage|Zimmermädchen|Roomboy")],
  ["o_cash", "Cash handling", "tech", HO, P("Kasse(?![\\p{L}])|Kassieren|Kassenabrechnung|Kassensystem")],
  ["o_breakfast", "Breakfast service", "tech", HO, P("Frühstück")],
  ["o_events", "Banquets and catering", "tech", HO, P("Bankett|Catering")],

  /* ---------------- occupational skills: construction and technical ---------------- */
  ["c_weld", "Welding", "tech", C, "(?<![\\p{L}])(?:[Ss]chwei(?:ß|ss)(?:en|arbeiten|technik|verfahren)|MAG|WIG|MIG|E-Hand)(?![\\p{L}])", "u"],
  ["c_assembly", "Assembly and installation", "tech", C, P("Montage|montieren|Installation|installieren")],
  ["c_maint", "Maintenance and repair", "tech", C, P("Wartung|Instandhaltung|Instandsetzung|Reparatur|warten\\s+und\\s+instand")],
  ["c_fault", "Fault finding and diagnosis", "tech", C, P("Fehler(?:suche|diagnose|analyse|behebung)|Störungs(?:suche|behebung|beseitigung|analyse)|Diagnose")],
  ["c_plc", "PLC and automation", "tech", C, "(?<![\\p{L}])(?:SPS|S7|TIA|Steuerungstechnik|Automatisierungstechnik|Automatisierung)(?![\\p{L}])", "u"],
  ["c_elec", "Electrical installation", "tech", C, P("Elektroinstallation|Elektroanlage|elektrische[nr]?\\s+Anlage|Schaltschrank|VDE")],
  ["c_hydr", "Hydraulics and pneumatics", "tech", C, P("Hydraulik|Pneumatik")],
  ["c_cnc", "CNC machining", "tech", C, "(?<![\\p{L}])(?:CNC|Zerspanung|Fräsmaschine|Drehmaschine|Fräsen)(?![\\p{L}])", "u"],
  ["c_drawings", "Reading technical drawings", "tech", C, P("technische[nr]?\\s+Zeichnung|Zeichnungen\\s+lesen|Zeichnungslesen|Bauzeichnung|Schaltpl(?:an|äne)")],
  ["c_shk", "Plumbing, heating and air conditioning", "tech", C, P("Sanitär|Heizung|Lüftung|Klima(?:technik|anlage)|SHK|Wärmepumpe")],
  ["c_interior", "Drywall, tiling and interior finishing", "tech", C, P("Trockenbau|Innenausbau|Fliesen|Estrich|Bodenbel")],
  ["c_masonry", "Concrete, masonry and formwork", "tech", C, P("Beton|Maurer|Mauerwerk|Schalung|Schalungsbau")],
  ["c_vehicle", "Vehicle and high-voltage systems", "tech", C, P("Kfz|Hochvolt|HV-(?:Technik|Qualifikation)|Fahrzeugdiagnose|Nutzfahrzeug")],
  ["c_machine", "Machine and plant operation", "tech", C, P("Maschinenführ|Anlagenführ|Maschinenbedien|Anlagenbedien|Maschinen\\s+bedienen|Bedienung\\s+von\\s+(?:Maschinen|Anlagen)")],

  /* ---------------- occupational skills: logistics ---------------- */
  ["l_pick", "Order picking", "tech", LG, P("Kommissionier")],
  ["l_goods", "Goods in and out", "tech", LG, P("Waren(?:eingang|ausgang|annahme|eingangskontrolle)")],
  ["l_load", "Loading and unloading", "tech", LG, P("Be-\\s*und\\s+Entlad|Verladung|verladen|Beladung|Entladung|beladen|entladen")],
  ["l_secure", "Load securing", "tech", LG, P("Ladungssicherung")],
  ["l_inventory", "Inventory and stock control", "tech", LG, P("Inventur|Bestandskontrolle|Bestands(?:führung|pflege|management)")],
  ["l_wms", "Warehouse management system", "tech", LG, "(?<![\\p{L}])(?:Lagerverwaltungssystem|WMS|LVS)(?![\\p{L}])", "u"],
  ["l_scan", "Scanners and handheld devices", "tech", LG, "(?<![\\p{L}])(?:[Ss]canner|[Hh]andscanner|MDE|[Ss]cannen)(?![\\p{L}])", "u"],
  ["l_dispatch", "Route planning and dispatch", "tech", LG, P("Tour(?:en)?planung|Disposition|disponieren|Disponent")],
  ["l_pack", "Packing", "tech", LG, P("Verpack|verpacken|Packen")],
  ["l_delivery", "Delivery", "tech", LG, P("Zustellung|ausliefern|Auslieferung|zustellen")],

  /* ---------------- digital ---------------- */
  ["d_office", "MS Office and Excel", "digital", "all", "(?<![\\p{L}])(?:MS[-\\s]?Office|Microsoft\\s*Office|Office-Programm|Excel|Outlook)(?![\\p{L}])", "u"],
  ["d_sap", "SAP", "digital", "all", "(?<![\\p{L}])SAP(?![\\p{L}])", "u"],
  ["d_it", "Basic IT and PC skills", "digital", "all", P("EDV|PC-Kenntnisse|Computerkenntnisse|IT-Kenntnisse|Umgang\\s+mit\\s+(?:dem\\s+)?(?:PC|Computer)|digitale[nr]?\\s+Medien")],
  ["d_systems", "Digital documentation and software", "digital", "all", P("digitale[nr]?\\s+(?:Dokumentation|Pflegedokumentation|Systeme|Arbeitsmittel)|Software|Tablet(?!t)(?:s)?(?![\\p{L}])")],

  /* ---------------- languages ---------------- */
  ["g_german", "German", "lang", "all", P("Deutschkenntnisse|deutsche[nr]?\\s+Sprache|Deutsch\\s+(?:in\\s+Wort|sprechen|Niveau|B1|B2|C1|C2|A2)|Sprachniveau|Deutsch(?:kenntnisse)?\\s*\\(")],
  ["g_english", "English", "lang", "all", P("Englisch|English")],
  ["g_other", "Another language", "lang", "all", P("Französisch|Spanisch|Italienisch|Polnisch|Russisch|Türkisch|Arabisch|Rumänisch|Ukrainisch|Kroatisch|Serbisch|Bulgarisch|Ungarisch|Portugiesisch")],

  /* ---------------- personal skills ---------------- */
  ["s_team", "Teamwork", "soft", "all", P("Team(?:fähig|geist|player|arbeit|orientier|work)|im\\s+Team")],
  ["s_reliable", "Reliability", "soft", "all", P("zuverlässig|Zuverlässigkeit")],
  ["s_resilient", "Resilience under pressure", "soft", "all", P("belastbar|Belastbarkeit|Stressresistenz|stressresistent")],
  ["s_flexible", "Flexibility", "soft", "all", P("Flexibilität(?!:)|flexibel\\s+(?:einsetzbar|in\\s|und\\s|einzusetzen)|zeitlich\\s+flexibel|flexible[nr]?\\s+Einsatz|Einsatzflexibilität")],
  ["s_comm", "Communication", "soft", "all", P("Kommunikations(?:fähigkeit|stärke|stark|geschick)|kommunikativ")],
  ["s_empathy", "Empathy", "soft", "all", P("Empathie|empathisch|einfühlsam|Einfühlungsvermögen")],
  ["s_independent", "Working independently", "soft", "all", P("selbst(?:st)?ändige[nrs]?\\s+Arbeit|Selbst(?:st)?ändigkeit|eigenverantwortlich|selbst(?:st)?ändig\\s+(?:arbeiten|und)")],
  ["s_care", "Care and accuracy", "soft", "all", P("Sorgfalt|sorgfältig|Genauigkeit|gewissenhaft")],
  ["s_customer", "Customer and guest focus", "soft", "all", P("Kundenorientier|kundenfreundlich|Freundlichkeit|freundliche[sn]?\\s+(?:und\\s+\\S+\\s+)?Auftreten|Gastfreundschaft|Serviceorientier|Dienstleistungsorientier|Gastgeber|Umgang\\s+mit\\s+(?:Kunden|Gästen|Patienten|Menschen)")],
  ["s_punctual", "Punctuality", "soft", "all", P("pünktlich|Pünktlichkeit")],
  ["s_physical", "Physical fitness", "soft", "all", P("körperliche[nr]?\\s+(?:Belastbarkeit|Fitness|Arbeit|Eignung)|körperlich\\s+(?:fit|belastbar)")],
  ["s_motivation", "Motivation and commitment", "soft", "all", P("Motivation(?!\\s+von)|Eigenmotivation|Einsatzbereitschaft|Leistungsbereitschaft|Engagement(?!\\s+für\\s+(?:Sie|dich|Ihre))")],
  ["s_responsible", "Sense of responsibility", "soft", "all", P("Verantwortungsbewusst|Verantwortungsgefühl")],
  ["s_learn", "Willingness to learn", "soft", "all", P("Lernbereit|Weiterbildungsbereit|Bereitschaft\\s+zur\\s+(?:Weiter|Fort)bildung")],

  /* ---------------- experience and entry ---------------- */
  ["e_required", "Work experience asked for", "exp", "all", P("Berufserfahrung|Erfahrung\\s+(?:in|im|als|mit|aus)\\s")],
  ["e_years", "Several years of experience", "exp", "all", P("mehrjährige|(?:\\d+|zwei|drei|vier|fünf)\\s*\\+?\\s*-?\\s*Jahre?n?\\s+(?:Berufs)?erfahrung")],
  ["e_changer", "Career changers welcome", "exp", "all", P("Quereinst")],
  ["e_starter", "No experience needed", "exp", "all", P("Berufsanfänger|Berufseinsteiger|ohne\\s+(?:Berufs)?erfahrung|keine\\s+(?:Vorkenntnisse|Erfahrung)|ungelernt|angelernt")],

  /* ---------------- job conditions: working time ---------------- */
  ["t_shift", "Shift work", "time", "all", P("Schicht(?:dienst|arbeit|system|betrieb|modell)|\\d-Schicht|Wechselschicht|Früh-\\s*,?\\s*(?:und\\s+)?Spät")],
  ["t_night", "Night work", "time", "all", P("Nacht(?:dienst|schicht|arbeit|wache)")],
  ["t_weekend", "Weekend or holiday work", "time", "all", P("Wochenend(?:dienst|arbeit|einsätze|schicht)|Sonn-\\s*und\\s*Feiertag|an\\s+Wochenenden\\s+(?:und|arbeiten)")],
  ["t_oncall", "On-call duty", "time", "all", P("Rufbereitschaft|Bereitschaftsdienst|Bereitschaftszeit|Rufdienst")],
  ["t_full", "Full-time", "time", "all", P("Vollzeit")],
  ["t_part", "Part-time possible", "time", "all", P("Teilzeit")],
  ["t_flex", "Flexible hours", "time", "all", P("flexible[nr]?\\s+Arbeitszeit|Gleitzeit|Wunscharbeitszeit|Wunschdienstplan|Dienstplan(?:gestaltung)?\\s+nach\\s+Wunsch|planbare|verlässliche[nr]?\\s+Dienstpl")],

  /* ---------------- job conditions: contract ---------------- */
  ["k_permanent", "Permanent contract", "contract", "all", P("unbefristet")],
  ["k_fixed", "Fixed-term contract", "contract", "all", "(?<![\\p{L}])befristet", "iu"],
  ["k_agency", "Agency work (Zeitarbeit)", "contract", "all", P("Zeitarbeit|Arbeitnehmerüberlassung|Personaldienstleist|Übernahme(?:chance|option|möglichkeit|perspektive)|Kundenunternehmen|Kundenbetrieb")],
  ["k_minijob", "Mini-job", "contract", "all", P("Minijob|geringfügig")],

  /* ---------------- job conditions: pay ---------------- */
  ["p_tariff", "Collective pay agreement", "pay", "all", "(?<![\\p{L}])(?:[Tt]arif|TVöD|TV-L|AVR|TV-Ärzte|Haustarif|BAT)", "u"],
  ["p_amount", "Pay amount stated", "pay", "all", "\\d[\\d.,]*\\s*(?:€|Euro|EUR)(?![\\p{L}])|€\\s*\\d", "u"],
  ["p_bonus", "Bonuses and allowances", "pay", "all", P("Zuschl(?:ag|äge)|Zulage|Prämie|Bonus")],
  ["p_13th", "Holiday or Christmas pay", "pay", "all", P("Urlaubsgeld|Weihnachtsgeld|Jahressonderzahlung|13\\.\\s*(?:Monats)?gehalt")],

  /* ---------------- job conditions: benefits and support ---------------- */
  ["b_leave", "28 or more days of leave", "benefit", "all", "(?<!\\d)(?:2[89]|3[0-6])\\s*(?:Tage|Urlaubstage|Arbeitstage)", "iu"],
  ["b_pension", "Company pension", "benefit", "all", P("betriebliche[nr]?\\s+Alters(?:vorsorge|versorgung)|bAV|Zusatzversorgung|VBL|Altersvorsorge")],
  ["b_training", "Training and development", "benefit", "all", P("Weiterbildung|Fortbildung|Schulung|Entwicklungsmöglichkeit|Karrieremöglichkeit")],
  ["b_onboard", "Structured onboarding", "benefit", "all", P("Einarbeitung")],
  ["b_bike", "Bike leasing", "benefit", "all", P("Job\\s*Rad|Jobrad|Dienstrad|Bike\\s*-?\\s*Leasing|Fahrrad\\s*-?\\s*Leasing|Bikeleasing|Lease\\s*a\\s*Bike")],
  ["b_car", "Company car", "benefit", "all", P("Dienstwagen|Firmenwagen|Firmenfahrzeug|Dienstfahrzeug")],
  ["b_ticket", "Travel subsidy or Deutschlandticket", "benefit", "all", P("Deutschland\\s*-?\\s*[Tt]icket|Jobticket|Fahrtkosten|Fahrgeld")],
  ["b_childcare", "Childcare support", "benefit", "all", P("Kinderbetreuung|Kita|Betriebskindergarten|Kindergarten")],
  ["b_health", "Health and fitness offers", "benefit", "all", P("Gesundheitsmanagement|Gesundheitsförderung|Gesundheitsangebot|Fitness(?:studio|-?Club|bereich|zuschuss|angebot|-Studio|raum)|Urban\\s*Sports|Wellpass|EGYM|Hansefit")],
  ["b_housing", "Housing help", "benefit", "all", P("Wohnungssuche|Wohnungsvermittlung|Unterkunft|Wohnraum|Personalwohn|Mitarbeiterwohn|Wohnmöglichkeit|Wohnung\\s+(?:gestellt|vorhanden|zur\\s+Verfügung|wird)")],
  ["b_langcourse", "Language course", "benefit", "all", P("Sprachkurs|Deutschkurs|Sprachförderung|Sprachunterricht")],
  ["b_discount", "Staff discounts", "benefit", "all", P("Corporate\\s*Benefits|Mitarbeiterrabatt|Personalrabatt|Mitarbeiterangebot|Vergünstigung")],
  ["b_meals", "Meals or drinks", "benefit", "all", P("Verpflegung|Mitarbeiteressen|Personalessen|Essenszuschuss|Betriebskantine|Kantine\\s+(?:vor\\s+Ort|mit)|kostenlose[nr]?\\s+(?:Getränke|Mahlzeit|Essen|Kaffee)")],
];
