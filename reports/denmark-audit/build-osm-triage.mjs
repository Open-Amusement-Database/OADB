import fs from "node:fs";

const inputPath = new URL("./osm-theme-park-candidates.json", import.meta.url);
const outputPath = new URL("./osm-candidate-triage.json", import.meta.url);
const source = JSON.parse(fs.readFileSync(inputPath, "utf8"));

const osmUrl = (osmId) => `https://www.openstreetmap.org/${osmId}`;
const defs = new Map();
const add = (ids, definition) => {
  for (const id of ids) defs.set(id, { ...definition });
};

const duplicate = (ids, matchedParkId, matchedParkName, reason) =>
  add(ids, {
    auditState: "confirmed-match",
    matchedParkId,
    matchedParkName,
    venueCategory: "fixed amusement or theme park",
    reason,
  });

const current = (ids, candidateName, category, reason, checkedUrls = []) =>
  add(ids, {
    auditState: "source-only-in-scope-current",
    candidateName,
    venueCategory: category,
    reason,
    checkedUrls,
  });

const out = (ids, category, reason) =>
  add(ids, {
    auditState: "probable-out-of-scope",
    venueCategory: category,
    reason,
  });

duplicate(
  ["way/105806946"],
  "q892017",
  "BonBon-Land",
  "OSM feature is the repository park BonBon-Land; Wikidata Q892017 and the official site agree.",
);
duplicate(
  ["way/138574716"],
  "q6206829",
  "Brændesgårdshaven",
  "OSM feature is the repository park Brændesgårdshaven; Wikidata Q6206829 and the official site agree.",
);
duplicate(
  ["way/98726845"],
  "q593464",
  "Djurs Sommerland",
  "OSM feature is the repository park Djurs Sommerland; Wikidata Q593464 and the official site agree.",
);
duplicate(
  ["way/4521936"],
  "q496893",
  "Dyrehavsbakken",
  "OSM feature is the repository park Bakken; Wikidata Q496893 and the official site agree.",
);
duplicate(
  ["way/377373792"],
  "q19588537",
  "Fyns Sommerland",
  "OSM feature is the reopened Fyns Sommerland site represented by the repository record q19588537.",
);
duplicate(
  ["way/146843471"],
  "q125316",
  "Fårup Sommerland",
  "OSM feature is the repository park Fårup Sommerland; Wikidata Q125316 and the official site agree.",
);
duplicate(
  ["way/97007120"],
  "q1688118",
  "Jesperhus Feriepark",
  "OSM feature is the repository park Jesperhus; Wikidata Q1688118 and the official site agree.",
);
duplicate(
  ["way/34963526"],
  "q1063513",
  "LEGOLAND Billund",
  "OSM feature is the repository park LEGOLAND Billund; Wikidata Q1063513 and the official site agree.",
);
duplicate(
  ["relation/1396941"],
  "q12336409",
  "Sommerland Sjælland",
  "OSM relation is the repository park Sommerland Sjælland; Wikidata Q12336409 and the official site agree.",
);
duplicate(
  ["way/314752241"],
  "q110289",
  "Tivoli",
  "OSM feature is the repository park Tivoli; Wikidata Q110289 and the official site agree.",
);
duplicate(
  ["way/143397006"],
  "q3529963",
  "Tivoli Friheden",
  "OSM feature is the repository park Tivoli Friheden; Wikidata Q3529963 and the official site agree.",
);
duplicate(
  ["way/94561506"],
  "q1159506",
  "Universe Science Park",
  "OSM feature is the repository park Universe; Wikidata Q1159506 and the official site agree.",
);
duplicate(
  ["way/591640578"],
  "wow-park-billund",
  "WOW PARK Billund",
  "OSM feature is the source-only park record created from the current WOW PARK Billund site.",
);
duplicate(
  ["way/491206931"],
  "wow-park-skjern",
  "WOW PARK Skjern",
  "OSM feature is the source-only park record created from the current WOW PARK Skjern site.",
);
duplicate(
  ["way/176483473"],
  "cirkusland",
  "Cirkusland",
  "OSM feature is the source-only seasonal Cirkusland record created from the current Arena Cirkusland site; the official page does not expose individually named attractions.",
);
duplicate(
  ["node/699656770"],
  "madsby-legepark",
  "Madsby Legepark",
  "OSM feature is the current municipal Madsby Legepark record created from the official Madsbyparken site.",
);
duplicate(
  ["way/172496454"],
  "fun-park-hirtshals",
  "Fun-Park Hirtshals",
  "OSM feature is the current Fun-Park Hirtshals record created from the official visitor-farm site.",
);

current(
  ["way/445233984"],
  "Adventure Park Ringkøbing",
  "adventure/minigolf park",
  "Current official activity page describes a public family park with adventure golf, minigolf, football golf, bowls, football pool and indoor play; tourism listings classify it as a theme park.",
  [
    "https://www.adventure-park.dk/aktiviteter",
    "https://www.visitdenmark.com/denmark/plan-your-trip/adventure-park-gdk602790",
  ],
);
current(
  ["way/992131509"],
  "Event Park Danmark",
  "large outdoor activity park",
  "Official operator describes a 52-hectare public park with paintball, adventure golf, disc golf, ATV and other activities. It is a strong amusement-industry discovery lead, but not a mechanical-ride park.",
  ["https://eventparkdanmark.dk/p/parken", "https://eventparkdanmark.dk/p/privat/aktiviteter"],
);
current(
  ["way/185758557"],
  "Family Farm Fun Park",
  "family farm/fun park",
  "Official operator and tourism listing describe an admission-based family park with carousel, pedal go-karts, slides, lake boats, play areas, animals and pony/tractor rides.",
  [
    "https://family-farm.dk/DK/Vi%20Tilbyder.aspx",
    "https://www.visitdenmark.com/denmark/plan-your-trip/family-farm-fun-park-gdk596920",
  ],
);
current(
  ["way/353784583"],
  "Golf & Fun Park",
  "family golf/activity park",
  "Current operator and tourism discovery pages identify a public Marielyst family park centered on multiple golf/activity experiences; include as a non-mechanical source-only park candidate.",
  [
    "https://www.golffunpark.dk/events",
    "https://www.visitdenmark.dk/danmark/explore/golf-fun-park-gdk615824",
  ],
);
current(
  ["way/172496454"],
  "Fun-Park Hirtshals",
  "visitor farm/family activity park",
  "Official site confirms a current visitor farm with animal areas, train ride, archery, mooncars, playground and family activities. It is retained as a narrow source-only candidate pending the repository's zoo/farm scope decision.",
  [
    "https://funparkhirtshals.dk/",
    "https://www.visitdenmark.com/denmark/plan-your-trip/fun-park-hirtshals-gdk594893",
  ],
);
current(
  ["node/699656770"],
  "Madsby Legepark",
  "municipal family activity park",
  "Municipal operator calls it a free outdoor activity park with Madsby Train, boats, minigolf, mooncars, obstacle course and mini-zoo; it is a substantive family attraction despite free admission.",
  [
    "https://www.madsbyparken.dk/en/madsby-activity-park",
    "https://www.madsbyparken.dk/da/madsby-legepark/aabningstider",
  ],
);
current(
  ["way/437935728"],
  "Kalvehave Labyrintpark",
  "maze/activity park",
  "Official operator and VisitDenmark describe a seasonal admission park with eight mazes, games and brain teasers, explicitly marketed as a family attraction/theme-park-like experience.",
  [
    "https://www.kalvehave-labyrintpark.dk/",
    "https://www.visitdenmark.com/denmark/plan-your-trip/kalvehave-maze-park-gdk615334",
  ],
);
current(
  ["way/229014632"],
  "Labyrinthia",
  "maze/theme park",
  "VisitDenmark explicitly classifies Labyrinthia as an amusement and theme park; operator evidence describes eight mazes and a paid Puzzle Center.",
  [
    "https://www.visitdenmark.dk/danmark/explore/labyrint-og-temapark-labyrinthia-gdk604563",
    "https://www.visitdenmark.com/denmark/plan-your-trip/labyrinthia-fun-play-and-learning-gdk604563",
  ],
);
current(
  ["way/38457572"],
  "Rømø Lege- og Labyrintpark",
  "play/labyrinth theme park",
  "Current operator and VisitDenmark classify this as an amusement/theme park with large and small labyrinths, games and a paid family day out.",
  [
    "https://romolab.dk/samarbejdspartner/",
    "https://www.visitdenmark.com/denmark/plan-your-trip/romo-play-and-labyrinth-park-gdk1076936",
  ],
);
current(
  ["node/7685008510"],
  "SagaLand",
  "seasonal fairy-tale amusement park",
  "Current official site calls SagaLand an unusual amusement park with puzzle hunts, themed sets, horse shows, games and paid seasonal admission.",
  ["https://sagaland.dk/en/", "https://sagaland.opdagdanmark.dk/"],
);
current(
  ["way/172496454"],
  "Fun-Park Hirtshals",
  "visitor farm/family activity park",
  "Official site confirms a current visitor farm with animal areas, train ride, archery, mooncars, playground and family activities. It is retained as a narrow source-only candidate pending the repository's zoo/farm scope decision.",
  [
    "https://funparkhirtshals.dk/",
    "https://www.visitdenmark.com/denmark/plan-your-trip/fun-park-hirtshals-gdk594893",
  ],
);

current(
  ["way/1414503357"],
  "Gorilla Park",
  "high-ropes adventure park",
  "Official operator identifies a paid high-ropes/adventure experience rather than a conventional amusement/theme park; retained as a source-only adventure-park candidate for scope reconciliation.",
  ["https://www.gorillapark.dk"],
);
current(
  ["way/154530945"],
  "Kildedal Event",
  "outdoor event/activity park",
  "Operator/discovery pages confirm a current outdoor venue with football golf, frisbee golf, football pool, bumper balls and laser game; retained as a narrow source-only candidate pending event-venue scope policy.",
  ["http://kildedalevent.dk/", "https://dkbyday.dk/oplevelser/kildedal-event/"],
);
current(
  ["way/102671849"],
  "Verdenskortet",
  "miniature/model park",
  "Official operator and tourism discovery identify the current paid miniature world park; retained as a source-only candidate because it is a substantial themed visitor attraction but not a ride park.",
  ["https://www.verdenskortet.dk/"],
);
current(
  ["node/4458078178"],
  "Wild N Fun",
  "outdoor activity park",
  "Discovery evidence identifies a current outdoor activity venue with go-karts, laser game, minigolf, bumpers and Segway; retained as a source-only candidate for park-estate scope review.",
  ["http://www.wildnfun.dk/", "https://dkbyday.dk/oplevelser/wildnfun-og-ejendomme-v-h-kobberup/"],
);
out(
  [
    "node/13016361667",
    "way/127537641",
    "way/743351316",
    "node/7265490740",
    "way/157181264",
    "node/4565562613",
    "node/6700902449",
    "node/12796398745",
    "node/13152867660",
    "node/8217883225",
    "way/539794441",
    "node/6754266530",
    "node/4717223481",
    "node/1709319476",
    "node/8809166035",
    "way/173009084",
    "node/3888557042",
    "way/121676704",
    "node/4054280918",
    "node/4622519115",
    "node/4420368510",
    "node/7158656381",
  ],
  "indoor play/trampoline/escape/sports entertainment",
  "Official names and websites identify indoor playlands, trampoline parks, escape rooms, bowling/action centres or indoor sports centres, not fixed amusement/theme parks.",
);
out(
  [
    "way/72700219",
    "way/500237527",
    "way/112279449",
    "way/176573742",
    "way/69343175",
    "way/498338621",
    "node/1684829723",
  ],
  "museum, zoo/aquarium or living-history attraction",
  "Official operators identify a medieval centre, treetop adventure site, animal park, Viking living-history centre, public game park or similar educational/nature attraction rather than an amusement/theme park.",
);
out(
  ["way/51264063", "way/931488722", "way/1414503357", "way/165372395", "way/477415942"],
  "camping, zoo/farm, adventure or model park",
  "The venue is primarily a camping resort, animal farm/zoo, high-ropes site, model-railway park or miniature attraction; the OSM theme_park tag overstates amusement-park scope.",
);
out(
  ["way/992131509", "way/154530945"],
  "outdoor event/activity venue",
  "The operator evidence describes a bookable sports/team-event venue rather than a general amusement/theme park; kept in the candidate audit but should not be silently promoted to an OADB park.",
);
out(
  ["node/9018426342"],
  "playground supplier/office",
  "The official Naturleg site identifies a playground-design and outdoor-space supplier at the mapped address, not a visitor attraction.",
);
out(
  ["way/398006655"],
  "paintball/event centre",
  "The official NaturligLeg site identifies a paintball, football-golf and event centre; this is a bookable activity venue rather than a conventional amusement/theme park.",
);
out(
  ["way/445233984"],
  "adventure/minigolf park",
  "This row is also a confirmed source-only current candidate; the current definition above is authoritative.",
);
out(
  ["way/438647215"],
  "unidentified building",
  "The OSM object has only building=yes and tourism=theme_park, with no name, website, Wikidata identifier or corroborating identity; no entity match is safe.",
);
add(["way/438647215"], {
  auditState: "unresolved-identity",
  venueCategory: "unidentified building",
  reason:
    "The OSM object has only building=yes and tourism=theme_park, with no name, website, Wikidata identifier or corroborating identity; no entity match is safe.",
});

// Restore the intended states for rows that appear in more than one broad grouping.
current(
  ["way/445233984"],
  "Adventure Park Ringkøbing",
  "adventure/minigolf park",
  "Current official activity page describes a public family park with adventure golf, minigolf, football golf, bowls, football pool and indoor play; tourism listings classify it as a theme park.",
  [
    "https://www.adventure-park.dk/aktiviteter",
    "https://www.visitdenmark.com/denmark/plan-your-trip/adventure-park-gdk602790",
  ],
);
current(
  ["way/1414503357"],
  "Gorilla Park",
  "high-ropes adventure park",
  "Official operator identifies a paid high-ropes/adventure experience rather than a conventional amusement/theme park; retained as a source-only adventure-park candidate for scope reconciliation.",
  ["https://www.gorillapark.dk"],
);
current(
  ["way/154530945"],
  "Kildedal Event",
  "outdoor event/activity park",
  "Operator/discovery pages confirm a current outdoor venue with football golf, frisbee golf, football pool, bumper balls and laser game; retained as a narrow source-only candidate pending event-venue scope policy.",
  ["http://kildedalevent.dk/", "https://dkbyday.dk/oplevelser/kildedal-event/"],
);
current(
  ["way/102671849"],
  "Verdenskortet",
  "miniature/model park",
  "Official operator and tourism discovery identify the current paid miniature world park; retained as a source-only candidate because it is a substantial themed visitor attraction but not a ride park.",
  ["https://www.verdenskortet.dk/"],
);
current(
  ["node/4458078178"],
  "Wild N Fun",
  "outdoor activity park",
  "Discovery evidence identifies a current outdoor activity venue with go-karts, laser game, minigolf, bumpers and Segway; retained as a source-only candidate for park-estate scope review.",
  ["http://www.wildnfun.dk/", "https://dkbyday.dk/oplevelser/wildnfun-og-ejendomme-v-h-kobberup/"],
);
current(
  ["way/172496454"],
  "Fun-Park Hirtshals",
  "visitor farm/family activity park",
  "Official site confirms a current visitor farm with animal areas, train ride, archery, mooncars, playground and family activities. It is retained as a narrow source-only candidate pending the repository's zoo/farm scope decision.",
  [
    "https://funparkhirtshals.dk/",
    "https://www.visitdenmark.com/denmark/plan-your-trip/fun-park-hirtshals-gdk594893",
  ],
);
current(
  ["way/185758557"],
  "Family Farm Fun Park",
  "family farm/fun park",
  "Official operator and tourism listing describe an admission-based family park with carousel, pedal go-karts, slides, lake boats, play areas, animals and pony/tractor rides.",
  [
    "https://family-farm.dk/DK/Vi%20Tilbyder.aspx",
    "https://www.visitdenmark.com/denmark/plan-your-trip/family-farm-fun-park-gdk596920",
  ],
);
current(
  ["way/992131509"],
  "Event Park Danmark",
  "large outdoor activity park",
  "Official operator describes a 52-hectare public park with paintball, adventure golf, disc golf, ATV and other activities. It is a strong amusement-industry discovery lead, but not a mechanical-ride park.",
  ["https://eventparkdanmark.dk/p/parken", "https://eventparkdanmark.dk/p/privat/aktiviteter"],
);
current(
  ["way/437935728"],
  "Kalvehave Labyrintpark",
  "maze/activity park",
  "Official operator and VisitDenmark describe a seasonal admission park with eight mazes, games and brain teasers, explicitly marketed as a family attraction/theme-park-like experience.",
  [
    "https://www.kalvehave-labyrintpark.dk/",
    "https://www.visitdenmark.com/denmark/plan-your-trip/kalvehave-maze-park-gdk615334",
  ],
);
current(
  ["way/229014632"],
  "Labyrinthia",
  "maze/theme park",
  "VisitDenmark explicitly classifies Labyrinthia as an amusement and theme park; operator evidence describes eight mazes and a paid Puzzle Center.",
  [
    "https://www.visitdenmark.dk/danmark/explore/labyrint-og-temapark-labyrinthia-gdk604563",
    "https://www.visitdenmark.com/denmark/plan-your-trip/labyrinthia-fun-play-and-learning-gdk604563",
  ],
);
current(
  ["way/38457572"],
  "Rømø Lege- og Labyrintpark",
  "play/labyrinth theme park",
  "Current operator and VisitDenmark classify this as an amusement/theme park with large and small labyrinths, games and a paid family day out.",
  [
    "https://romolab.dk/samarbejdspartner/",
    "https://www.visitdenmark.com/denmark/plan-your-trip/romo-play-and-labyrinth-park-gdk1076936",
  ],
);
current(
  ["node/7685008510"],
  "SagaLand",
  "seasonal fairy-tale amusement park",
  "Current official site calls SagaLand an unusual amusement park with puzzle hunts, themed sets, horse shows, games and paid seasonal admission.",
  ["https://sagaland.dk/en/", "https://sagaland.opdagdanmark.dk/"],
);
current(
  ["node/699656770"],
  "Madsby Legepark",
  "municipal family activity park",
  "Municipal operator calls it a free outdoor activity park with Madsby Train, boats, minigolf, mooncars, obstacle course and mini-zoo; it is a substantive family attraction despite free admission.",
  [
    "https://www.madsbyparken.dk/en/madsby-activity-park",
    "https://www.madsbyparken.dk/da/madsby-legepark/aabningstider",
  ],
);

// Reassert the repository matches after the broad category exclusions above.
duplicate(
  ["way/105806946"],
  "q892017",
  "BonBon-Land",
  "OSM feature is the repository park BonBon-Land; Wikidata Q892017 and the official site agree.",
);
duplicate(
  ["way/138574716"],
  "q6206829",
  "Brændesgårdshaven",
  "OSM feature is the repository park Brændesgårdshaven; Wikidata Q6206829 and the official site agree.",
);
duplicate(
  ["way/176483473"],
  "cirkusland",
  "Cirkusland",
  "OSM feature is the source-only seasonal Cirkusland record created from the current Arena Cirkusland site; the official page does not expose individually named attractions.",
);
duplicate(
  ["node/699656770"],
  "madsby-legepark",
  "Madsby Legepark",
  "OSM feature is the current municipal Madsby Legepark record created from the official Madsbyparken site.",
);
duplicate(
  ["way/172496454"],
  "fun-park-hirtshals",
  "Fun-Park Hirtshals",
  "OSM feature is the current Fun-Park Hirtshals record created from the official visitor-farm site.",
);

const triage = source.candidates.map((row) => {
  const definition = defs.get(row.osmId);
  if (!definition) throw new Error(`Missing OSM triage definition for ${row.osmId}`);
  const checkedUrls = [
    ...new Set([
      osmUrl(row.osmId),
      ...(row.website ? [row.website] : []),
      ...(definition.checkedUrls ?? []),
    ]),
  ];
  const result = {
    osmId: row.osmId,
    name: row.name,
    auditState: definition.auditState,
    matchedParkId: definition.matchedParkId ?? null,
    candidateName: definition.candidateName ?? definition.matchedParkName ?? null,
    venueCategory: definition.venueCategory,
    reason: definition.reason,
    checkedUrls,
  };
  return result;
});

const sourceWithState = {
  ...source,
  candidates: source.candidates.map((row, index) => ({
    ...row,
    auditState: triage[index].auditState,
    matchedParkId: triage[index].matchedParkId,
    candidateName: triage[index].candidateName,
    auditReason: triage[index].reason,
  })),
};

fs.writeFileSync(
  outputPath,
  `${JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      purpose:
        "Narrow final triage of every Danish OSM tourism=theme_park discovery row; no row is silently dropped.",
      allowedAuditStates: [
        "confirmed-match",
        "source-only-in-scope-current",
        "source-only-in-scope-historical",
        "probable-out-of-scope",
        "duplicate",
        "unresolved-identity",
        "review-required",
      ],
      source: source.source,
      method:
        "OSM object identity plus exact operator or tourism verification URLs; OSM/VisitDenmark/Wikidata are discovery or pre-approved evidence, while each scope decision remains explicitly recorded.",
      candidates: triage,
      counts: triage.reduce(
        (counts, row) => ({ ...counts, [row.auditState]: (counts[row.auditState] ?? 0) + 1 }),
        {},
      ),
      reviewRows: triage
        .filter((row) => ["review-required", "unresolved-identity"].includes(row.auditState))
        .map((row) => row.osmId),
    },
    null,
    2,
  )}\n`,
);
fs.writeFileSync(inputPath, `${JSON.stringify(sourceWithState, null, 2)}\n`);

console.log(
  JSON.stringify(
    {
      total: triage.length,
      counts: triage.reduce(
        (counts, row) => ({ ...counts, [row.auditState]: (counts[row.auditState] ?? 0) + 1 }),
        {},
      ),
      reviewRows: triage
        .filter((row) => ["review-required", "unresolved-identity"].includes(row.auditState))
        .map((row) => row.osmId),
    },
    null,
    2,
  ),
);
