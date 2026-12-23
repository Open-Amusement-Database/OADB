# Jardin d'Acclimatation — manufacturer enrichment (2026-11-23)

Park `q3090513`. Roster committed; this pass adds manufacturers (existing orgs only), official descriptions, height restrictions, and corrected `/attractions/` source URLs.

## Coverage

| Metric | Before | After |
|--------|-------:|------:|
| Attractions | 39 | 39 |
| `manufacturerIds` | 0 | **14** |
| Official descriptions | ~0 | **38** |
| `heightRestrictionCm` | 0 | **34** |
| Commons images | 0 | 0 (skipped; campaign 429 backoff) |

## Manufacturers applied

| Attraction | Org | Primary evidence |
|------------|-----|------------------|
| Speed Rockets | `gerstlauer-amusement-rides` | Official EN page; Wikipedia FR |
| Le Défi du Dragon (`q133689704`) | `gerstlauer-amusement-rides` | Ameland trade article; Wikipedia FR |
| Les Chaises Volantes | `zierer` | Wikipedia FR attraction list |
| La Tour de l'Horloge | `zierer` | Wikipedia FR |
| Tempête sur la Ferme | `zierer` | Wikipedia FR (Kontiki) |
| Les Grenouilles | `zamperla` | Wikipedia FR (Jump Around) |
| Les Chevaux Galopants | `soquet` | Wikipedia FR |
| L'Astrolabe | `sbf-visa-group` | Wikipedia FR (Techno Jump) |
| Les Side Cars, Les Bateaux Volants, L'Aéropostale | `technical-park` | Wikipedia FR |
| Les Gondoles | `mack-rides` | Wikipedia FR (Sea Storm) |
| Les Souris Mécaniques | `reverchon-industries` | Reverchon SC Junior product page |
| La Rivière des Chèvres (`q131424956`) | `reverchon-industries` | Wikipedia FR |

## Coordinator dependency requests

- `concept-1900` — Le Grand Carrousel (Wikipedia FR, 2018 Jules Verne carousel)
- `alterface-projects` — Le Kinétorium (interactive cinema; Wikipedia FR)
- `decauville` — Le Petit Train (historic 1878 narrow-gauge; Wikipedia FR)
- `kilic-lunapark` — Le Fort des Pirates (kiddie coaster; trade press only — no manufacturer org page citing this install)
- Le Bateau des Corsaires — no manufacturer on Wikipedia FR or official page
- La Grande Roue — manufacturer unknown
- Rafting Adventure — VR motion platform supplier not named in park press release (ParcPlaza communiqué)
- Jurassic Island VR / 360° — vendor not named in Wikipedia FR manufacturer list

## Gaps / notes

- Official slugs sometimes omit `le-` / `les-` (e.g. `bateaudescorsaires`, `fortdespirates`, `rivieredeslutins`, `les-speed-rockets`); records now use working `/attractions/` URLs.
- `le-sapin-merveilleux-jardin-dacclimatation`: Prismic type is listing hub, not a ride detail page — no standalone description/heights.
- Game stalls and heritage flats (miroirs, canots, rivière enchantée) have no citable manufacturers; left unlinked.
- Fort des Pirates: official page describes a family coaster; **not** linked to Kılıç pending primary manufacturer citation (per worker rules).

## Validation

`pnpm validate:data` passed 2026-11-23 (owned park + attraction JSON only in working tree for this scope).
