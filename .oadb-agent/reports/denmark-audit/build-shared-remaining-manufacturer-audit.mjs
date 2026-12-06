import fs from "node:fs";

const fragmentDir = new URL("./parks/", import.meta.url);
const attractionDir = new URL("../../../src/content/attractions/", import.meta.url);
const attractionById = new Map();
for (const file of fs.readdirSync(attractionDir).filter((file) => file.endsWith(".json"))) {
  const attraction = JSON.parse(fs.readFileSync(new URL(file, attractionDir), "utf8"));
  attractionById.set(attraction.id, attraction);
}
const sourceFor = (id) => attractionById.get(id)?.sources?.map((source) => source.url) ?? [];
const outcomes = [];
const add = (claim) => outcomes.push(claim);
const applied = new Map([
  [
    "tivoli-daemonen",
    {
      manufacturerId: "bolliger-mabillard",
      rideModelId: "bolliger-mabillard-floorless-coaster",
      classification: "exactVariant",
      files: [
        "src/content/organizations/bolliger-mabillard.json",
        "src/content/rideModels/bolliger-mabillard-floorless-coaster.json",
      ],
    },
  ],
  [
    "tivoli-himmelskibet",
    {
      manufacturerId: "funtime-industries",
      rideModelId: "funtime-starflyer",
      classification: "exactVariant",
      files: [
        "src/content/organizations/funtime-industries.json",
        "src/content/rideModels/funtime-starflyer.json",
      ],
    },
  ],
  [
    "tivoli-det-gyldne-taarn",
    {
      manufacturerId: "s-s-worldwide",
      rideModelId: "s-and-s-tower-ride",
      classification: "modelFamily",
      files: [
        "src/content/organizations/s-s-worldwide.json",
        "src/content/rideModels/s-and-s-tower-ride.json",
      ],
    },
  ],
  [
    "tivoli-tik-tak",
    {
      manufacturerId: "mondial-rides",
      rideModelId: "mondial-shake",
      classification: "modelFamily",
      files: [
        "src/content/organizations/mondial-rides.json",
        "src/content/rideModels/mondial-shake.json",
      ],
    },
  ],
  [
    "tivoli-hotel-hikari",
    {
      manufacturerId: "gosetto",
      classification: "manufacturerOnly",
      files: ["src/content/organizations/gosetto.json"],
    },
  ],
  [
    "tivoli-musikkarrusellen",
    {
      manufacturerId: "bertazzon-3b",
      classification: "manufacturerOnly",
      files: ["src/content/organizations/bertazzon-3b.json"],
    },
  ],
  [
    "tivoli-svingkarrusellen",
    {
      manufacturerId: "bertazzon-3b",
      classification: "manufacturerOnly",
      files: ["src/content/organizations/bertazzon-3b.json"],
    },
  ],
  [
    "tivoli-tempeltaarnet",
    {
      manufacturerId: "sunkid-heege",
      classification: "manufacturerOnly",
      files: ["src/content/organizations/sunkid-heege.json"],
    },
  ],
  [
    "tivoli-tyfonens-oeje",
    {
      manufacturerId: "sbf-visa-group",
      classification: "manufacturerOnly",
      files: ["src/content/organizations/sbf-visa-group.json"],
    },
  ],
  [
    "djurs-sommerland-el-grito-drop-tower",
    {
      manufacturerId: "funtime-industries",
      classification: "manufacturerOnly",
      files: ["src/content/organizations/funtime-industries.json"],
    },
  ],
  [
    "tivoli-fyrtaarnet",
    {
      manufacturerId: "zamperla",
      classification: "manufacturerOnlyAlreadyApplied",
      files: ["src/content/organizations/zamperla.json"],
    },
  ],
]);
const coveredByReport = new Map([
  ["tivoli-astronomen", ".oadb-agent/reports/denmark-audit/shared-zierer-model-audit.json"],
  ["tivoli-kamelen", ".oadb-agent/reports/denmark-audit/shared-zierer-model-audit.json"],
  ["tivoli-maelkevejen", ".oadb-agent/reports/denmark-audit/shared-mack-model-audit.json"],
  ["q56425679", ".oadb-agent/reports/denmark-audit/shared-mack-model-audit.json"],
  ["djurs-sommerland-piraten", ".oadb-agent/reports/denmark-audit/shared-intamin-model-audit.json"],
  ["djurs-sommerland-dragekongen", ".oadb-agent/reports/denmark-audit/shared-intamin-model-audit.json"],
  ["djurs-sommerland-juvelen", ".oadb-agent/reports/denmark-audit/shared-intamin-model-audit.json"],
  ["q131421777", ".oadb-agent/reports/denmark-audit/shared-intamin-model-audit.json"],
  ["djurs-sommerland-midgardsormen", ".oadb-agent/reports/denmark-audit/shared-intamin-model-audit.json"],
  ["farup-sommerland-foenix", ".oadb-agent/reports/denmark-audit/shared-vekoma-model-audit.json"],
  ["farup-sommerland-orkanen", ".oadb-agent/reports/denmark-audit/shared-vekoma-model-audit.json"],
  ["q131466702", ".oadb-agent/reports/denmark-audit/shared-vekoma-model-audit.json"],
  ["farup-sommerland-lynet", ".oadb-agent/reports/denmark-audit/shared-gerstlauer-model-audit.json"],
  ["tivoli-friheden-vindfald", ".oadb-agent/reports/denmark-audit/shared-gerstlauer-model-audit.json"],
  ["minifigure-speedway-legoland-billund", ".oadb-agent/reports/denmark-audit/shared-zierer-model-audit.json"],
]);
const q110289 = JSON.parse(fs.readFileSync(new URL("./q110289.json", fragmentDir), "utf8"));
for (const ledger of q110289.rideModelLedger) {
  const support = applied.get(ledger.id);
  const covered = coveredByReport.get(ledger.id);
  const sourceUrls = sourceFor(ledger.id);
  if (support)
    add({
      attractionId: ledger.id,
      attractionName: attractionById.get(ledger.id)?.name ?? ledger.id,
      proposal: ledger.evidence,
      outcome: "applied",
      classification: support.classification,
      manufacturerId: support.manufacturerId,
      rideModelId: support.rideModelId ?? null,
      sourceUrls,
      filesChanged: support.files,
      reason:
        "Official park/manufacturer evidence supports the reusable organization and, where stated, the family mapping; no installation-specific model was invented.",
    });
  else if (covered)
    add({
      attractionId: ledger.id,
      attractionName: attractionById.get(ledger.id)?.name ?? ledger.id,
      proposal: ledger.evidence,
      outcome: "alreadyCoveredBySharedAudit",
      classification: ledger.classification,
      sourceUrls,
      coveredBy: covered,
      reason: "Handled by the dedicated manufacturer/model audit named in coveredBy.",
    });
  else if (ledger.classification === "notApplicable")
    add({
      attractionId: ledger.id,
      attractionName: attractionById.get(ledger.id)?.name ?? ledger.id,
      proposal: ledger.evidence,
      outcome: "notApplicable",
      classification: "notApplicable",
      sourceUrls,
      reason:
        "The fragment classifies this as a walkthrough/exhibit rather than a mechanical ride-model installation.",
    });
  else
    add({
      attractionId: ledger.id,
      attractionName: attractionById.get(ledger.id)?.name ?? ledger.id,
      proposal: ledger.evidence,
      outcome: "unresolved",
      classification: "unresolved",
      sourceUrls,
      reason:
        "Official park evidence establishes the attraction but does not identify a reusable manufacturer/product family; no unsupported mapping applied.",
    });
}
const explicit = [
  [
    "djurs-sommerland-el-grito-drop-tower",
    "Funtime Industries drop tower",
    "applied",
    "manufacturerOnly",
    [
      "https://djurssommerland.dk/om-djurs-sommerland/nyheder-og-presse/abner-27-april-djurs-sommerland-slaar-portene-op-til-hidtil-hoejeste-nyhed-el-grito-drop-tower/",
    ],
    "Official Djurs Sommerland announcement directly identifies Funtime Industries; the exact Funtime drop-tower variant is not established.",
  ],
  [
    "apocalypseburg-sky-battle",
    "Technical Park Aerobat",
    "unresolved",
    "unresolved",
    [
      "https://www.pretparken.be/NL/article/2248/legoland-billund-opent-dit-voorjaar-nieuw-themagebied",
      "https://www.legoland.dk/en/explore/the-park/attractions/apocalypseburg-sky-battle/",
    ],
    "Specialist evidence is not sufficient to apply a Technical Park model without primary or corroborating manufacturer evidence.",
  ],
  [
    "x-treme-racers",
    "Mack Rides wild mouse / LEGO Technic coaster family",
    "unresolved",
    "unresolved",
    [
      "https://ideas.lego.com/projects/55810791-6e42-4a6d-8ac5-45e0310a27b9",
      "https://www.legoland.dk/en/explore/the-park/attractions/",
    ],
    "LEGO-hosted discovery material does not establish a reusable Mack family/model for this installation; Mack audit explicitly left it unresolved.",
  ],
  [
    "polar-x-plorer-legoland-billund",
    "ZIERER Elevated Seating Coaster",
    "unresolved",
    "unresolved",
    [
      "https://www.legoland.dk/en/explore/the-park/attractions/",
      "https://de.wikipedia.org/wiki/Polar_X-plorer",
    ],
    "The model claim remains discovery-only; the ZIERER audit requires primary or corroborating trade evidence.",
  ],
  [
    "flying-eagle-legoland-billund",
    "ZIERER custom family coaster",
    "unresolved",
    "unresolved",
    [
      "https://www.legoland.dk/en/explore/the-park/attractions/",
      "https://www.mynewsdesk.com/dk/legolandbillund/pressreleases/legoland-r-aabnede-saeson-nummer-50-med-kongeligt-besoeg-2458513",
    ],
    "Official park material confirms the attraction but not manufacturer/model.",
  ],
  [
    "baver-rafting",
    "Intamin Rapids Ride",
    "alreadyCoveredBySharedAudit",
    "unresolved",
    [".oadb-agent/reports/denmark-audit/shared-intamin-model-audit.json"],
    "The dedicated Intamin audit retained this proposal as unresolved pending direct installation evidence.",
  ],
  [
    "vildsvinet",
    "Gerstlauer Euro-Fighter",
    "unresolved",
    "unresolved",
    ["https://en.wikipedia.org/wiki/Vild-Svinet"],
    "Existing Gerstlauer audit retained the candidate only; no qualifying manufacturer or corroborating source established the mapping.",
  ],
  [
    "viktor-vandorm",
    "ZIERER Force Coaster",
    "unresolved",
    "unresolved",
    ["https://de.wikipedia.org/wiki/BonBon-Land"],
    "Specialist-only relocation claim lacks qualifying corroboration.",
  ],
  [
    "hundeprut-rutsjebanen",
    "ZIERER Tivoli Coaster",
    "unresolved",
    "unresolved",
    ["https://de.wikipedia.org/wiki/Hundeprutterutschebanen"],
    "Specialist-only candidate lacks qualifying corroboration.",
  ],
  [
    "colorado-express-varde-sommerland",
    "ZIERER Tivoli",
    "unresolved",
    "unresolved",
    ["https://captaincoaster.com/en/coasters/4285/colorado-express-varde-sommerland"],
    "Specialist-only candidate remains outside the ZIERER audit's supported subset.",
  ],
  [
    "vekoma-boomerang-karolinelund",
    "Vekoma Boomerang",
    "alreadyCoveredBySharedAudit",
    "unresolved",
    ["https://rcdb.com/1048.htm"],
    "Historical candidate is retained as review-only and not linked without stronger evidence.",
  ],
];
for (const [attractionId, proposal, outcome, classification, sourceUrls, reason] of explicit) {
  const support = applied.get(attractionId);
  add({
    attractionId,
    attractionName: attractionById.get(attractionId)?.name,
    proposal,
    outcome,
    classification,
    manufacturerId: support?.manufacturerId,
    rideModelId: support?.rideModelId,
    sourceUrls,
    reason,
  });
}
const aggregate = [
  [
    "q1159506",
    "Universe current rides (10 unresolved manufacturer/model classifications)",
    "unresolved",
    "https://universe.dk/media/ab4k4sv4/2024.pdf",
  ],
  [
    "q1688118",
    "Jesperhus current rides (15 unresolved manufacturer/model classifications)",
    "unresolved",
    "https://www.jesperhus.dk/",
  ],
  [
    "q496893",
    "Dyrehavsbakken current attractions (no manufacturer/model evidence in official guide)",
    "unresolved",
    "https://bakken.dk/media/eaypkg1v/guide-til-forlystelser_a5_blok_2026.pdf",
  ],
  [
    "q1777677",
    "Knuthenborg Congo Splash, Kampala Express and Abebussen",
    "unresolved",
    "https://www.knuthenborg.dk/da/limpopoland",
  ],
];
for (const [parkId, proposal, outcome, sourceUrl] of aggregate)
  add({
    parkId,
    proposal,
    outcome,
    classification: "unresolved",
    sourceUrls: [sourceUrl],
    reason:
      "The assigned fragment records current identity but no qualifying manufacturer/product-family evidence; no shared entity or link applied.",
  });
const counts = Object.fromEntries(
  [...new Set(outcomes.map((row) => row.outcome))]
    .sort()
    .map((outcome) => [outcome, outcomes.filter((row) => row.outcome === outcome).length]),
);
const report = {
  auditDate: "2026-08-21",
  scope:
    "Remaining Denmark attraction manufacturer/model proposals in park fragments after dedicated Intamin, ZIERER, Vekoma, Gerstlauer and Mack audits. Manufacturer-only credits are included where a complete reusable organization was established; exact/family/custom links are applied only with matching official manufacturer/product evidence.",
  status: "complete-with-explicit-unresolved",
  sourcePolicy:
    "Official park/operator, manufacturer and government evidence used for applied claims. Specialist and Wikipedia material is discovery/corroboration only and never the sole basis for an applied mapping.",
  coveredAudits: [
    ".oadb-agent/reports/denmark-audit/shared-intamin-model-audit.json",
    ".oadb-agent/reports/denmark-audit/shared-zierer-model-audit.json",
    ".oadb-agent/reports/denmark-audit/shared-vekoma-model-audit.json",
    ".oadb-agent/reports/denmark-audit/shared-gerstlauer-model-audit.json",
    ".oadb-agent/reports/denmark-audit/shared-mack-model-audit.json",
  ],
  counts,
  appliedFiles: [
    "src/content/organizations/bolliger-mabillard.json",
    "src/content/organizations/funtime-industries.json",
    "src/content/organizations/s-s-worldwide.json",
    "src/content/organizations/gosetto.json",
    "src/content/organizations/bertazzon-3b.json",
    "src/content/organizations/sbf-visa-group.json",
    "src/content/organizations/mondial-rides.json",
    "src/content/organizations/sunkid-heege.json",
    "src/content/organizations/zamperla.json",
    "src/content/rideModels/bolliger-mabillard-floorless-coaster.json",
    "src/content/rideModels/funtime-starflyer.json",
    "src/content/rideModels/s-and-s-tower-ride.json",
    "src/content/rideModels/mondial-shake.json",
  ],
  claims: outcomes,
  unresolvedSummary:
    "Unresolved rows deliberately retain current attraction manufacturer/model values. Ellehammer and Thyroller were credited by the official Tivoli pages but no sufficiently identifiable reusable organization/product source was found; they remain unresolved rather than being represented by speculative entities. Gosetto, Bertazzon, Sunkid Heege and SBF-VISA are applied manufacturer-only because official manufacturer sites establish complete organizations but not exact product mappings for the named Tivoli installations.",
};
fs.writeFileSync(
  new URL("./shared-remaining-manufacturer-model-audit.json", import.meta.url),
  `${JSON.stringify(report, null, 2)}\n`,
);
console.log(JSON.stringify({ claims: outcomes.length, counts }, null, 2));
