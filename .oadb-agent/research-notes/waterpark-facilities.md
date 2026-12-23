# Water-park facilities — unresolved follow-ups

Updated 2026-11-16. Migrated facilities and covered evidence are stored in content; this file tracks only remaining decisions.

## Surf Beach duplicate and scope

- Records: `parks/surf-beach-q127932139.json` and `attractions/surf-beach-q127932139.json`, linked to Sunway Lagoon (`q3503999`).
- Gap: imports describe a water park, but the [official Sunway Lagoon page](https://sunwaylagoon.com/attraction/water-park/) identifies Surf Beach as a surf pool within its water park. A whole Sunway Lagoon Water Park facility would be a different identity.
- Next: decide whether to consolidate this pool into a newly created whole-water-park facility or retain it as a component attraction, then retire its duplicate park record with its identity accounted for. Both current records remain unchanged in this linked-water-park migration.

## Legacy complex records

- Records: Bruparck (`q994229`) and Walt Disney World Resort (`q206859`) are currently parks even though they represent broader complexes.
- Gap: the facility migration follows their existing parent links. Their separate amusement parks are not comprehensively linked as destination children, so filtering those individual parks cannot yet inherit the resort facilities.
- Next: audit all dependent entities and migrate each complex to a destination, preserving park identities, then attach the facilities there. Sources: [Walt Disney World water parks](https://disneyworld.disney.go.com/destinations/water-parks/); [Perspective Brussels report](https://perspective.brussels/sites/default/files/01_rie_pras_-_part_i_ii.1_20211209_nl.pdf).
