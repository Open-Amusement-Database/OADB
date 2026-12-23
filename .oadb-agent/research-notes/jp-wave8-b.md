# Japan research — wave8-b

Scope: Joypolis (q11310533), Namco Namja Town (q5364305), Immersive Fort Tokyo (q130711537). Checked 2026-11-28.

## Dependency requests

- **Joypolis — operator/owner orgs:** CA Sega Joypolis Ltd operates Tokyo Joypolis (`tokyo-joypolis.com`); Bandai Namco Amusement is the broader corporate family. Create/link `operatingOrganizationId` / ownership when JP org wave authorizes new records.
- **Joypolis — Sega (manufacturer):** Sega-developed cabinet attractions (Sonic Athletics, Transformers, Storm-G, etc.) lack a `sega` organization record; add org before `manufacturerIds` on those rides.
- **Joypolis — Alterface:** `pirates-plunder-joypolis` is an Alterface shooting theater per trade sources; no Alterface org in repo.
- **Immersive Fort — operator:** Katana / Immersive Fort operating entities not modeled; ownership lane `notApplicable` for attraction scope.

## Nonblocking limitations

- **Namja Town — Commons:** No on-subject Namja Town file with supported license found (`Namco_Namja_Town_entrance.jpg` absent; Sunshine City overview images are complex-wide, not park-specific).
- **Immersive Fort — Commons:** No eligible post-opening subject image found before closure; short operating life.
- **Joypolis — arcade banks:** `game/` zones (arcade, carnival, fun) treated as generic game floors, not individually inventoried per assignment rules.
- **Joypolis — seasonal stage shows:** `stageshow/` programmes are rotating events, not standing attractions.
