# Belgium amusement-estate audit

Audit date: 2026-08-21

This directory is the evidence and reconciliation record for the Belgian
amusement-estate audit. The machine-readable `master-ledger.json` contains the
per-park quantitative result, source URLs, inventory baselines, discrepancies,
classification totals, and review items for every repository park.

## Applied result

| Measure                                                       |    Result |
| ------------------------------------------------------------- | --------: |
| Repository parks audited                                      |        45 |
| Parks created                                                 |        10 |
| Parks updated                                                 |        34 |
| Parks audited but intentionally unchanged                     |         1 |
| Belgian attraction baseline                                   |       244 |
| Belgian attractions after audit                               |       670 |
| Attractions created                                           |       426 |
| Attractions updated                                           |       162 |
| Restaurants created                                           |       124 |
| Shops created                                                 |        35 |
| Eligible Commons image records and local assets imported      |        21 |
| Non-draft attractions with explicit ride-model classification | 669 / 669 |
| Duplicate or merge candidates requiring approval              |         4 |
| Organization references reviewed                              |        19 |
| Proposed new organizations requiring approval                 |         8 |

The 669 non-draft attractions classify as 26 exact variants, 52 model
families, 4 custom installations, 298 non-rides (`notApplicable`), and 289
unresolved mappings. No shared ride-model, manufacturer, organization, schema,
or registry change was applied without evidence sufficient to clear the audit's
approval gate.

Across park research lanes, the audit recorded 155 explicit `notFound` results,
91 `reviewRequired` lane outcomes, and 147 park-level review notes. The scope
audit reconciles all 77 OSM discovery rows and all 16 curated discovery rows.

## Reconciliation files

- `master-ledger.json`: all 45 parks, their attraction files, inventory counts,
  source URLs, lane outcomes, discrepancies, and per-park review notes.
- `scope-audit.json`: OSM and curated discovery disposition ledger.
- `duplicate-audit.json`: all 874 scoped park-estate rows and the four material
  merge candidates.
- `shared-model-audit.json`: complete classification of all 669 non-draft
  attractions and the unresolved ride-model backlog.
- `organization-audit.json`: operator/owner coverage, proposed organizations,
  alias risks, and unresolved legal identities.
- `parks/*.json`: compact evidence summaries for each individual park.

## Approval gates

1. Keep the standalone Océade park and merge/remove its Bruparck child duplicate.
2. Keep Bumballoon at Plopsaland Belgium, transfer the Q123412508 identity if
   verified, and remove the misassigned Plopsaqua De Panne record.
3. Merge Bobbejaanland's Dream Catcher/Dreamcatcher records after preserving the
   richer history, image, and Wikidata data.
4. Resolve Bobbejaanland's Revolution/(R)evolution identity after checking the
   two distinct Wikidata items.
5. Add a `cancelled` park status and cancellation history event before correcting
   Legoland Belgium and Plopsaqua Mechelen.
6. Decide whether to add historical park/site membership, park-land, animal
   exhibit, and experience/show/simulator/play-area modeling.
7. Approve source-only creation plans for Mini-Europe and Robotland; La Cabriole
   was researched and rejected as an educational/camp association rather than a
   public amusement park.

## Verification

- `pnpm check`: passed; zero Astro diagnostics and data validation passed for
  4,779 entries across 11 collections.
- Prettier check for every changed JSON, MJS, and TypeScript file: passed.
- `git diff --check`: passed.
- Image assets and relationships are covered by repository data validation; the
  duplicate audit found no duplicate Commons SHA-1 groups.
