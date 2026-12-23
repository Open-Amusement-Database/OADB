# Luna Park Fréjus — commons + description/height pass

**Park:** `q122973762` (29 seasonal rides)
**Checked:** 2026-11-23
**Ledger:** `.oadb-agent/research-runs/fr-2026-11-23/frejus-commons.json`

## Applied

| Attraction | Field | Evidence |
|------------|-------|----------|
| `gravity-luna-park-frejus` | description + `heightRestrictionCm.min` 120 | [Official per-ride page](https://lunaparkfrejus.fr/attractions/gravity/) — prose + “taille: 1m20 seul ou accompagné” |
| `le-saloon-luna-park-frejus` | description | [Official per-ride page](https://lunaparkfrejus.fr/attractions/le-saloon/) |
| `shaker-luna-park-frejus` | description + `heightRestrictionCm.min` 135 | [Official per-ride page](https://lunaparkfrejus.fr/attractions/shaker/) — prose + Détails Taille 135 |
| `techno-power-luna-park-frejus` | `heightRestrictionCm.min` 135 | [Official per-ride page](https://lunaparkfrejus.fr/attractions/techno-power/) — Détails Taille field only (no long description on page) |

## Descriptions / heights not found (official)

26/29 per-ride URLs resolve (Brooklyn slug is `broklyn` on site) but most listings are poster + category tags only — no `Long Details` body and no Taille field. Roster page [attractions-manèges](https://lunaparkfrejus.fr/attractions-maneges/) likewise has no height copy.

**Next step:** Operator could backfill Directorist “Long Details” / Taille custom fields; no eligible third-party height table for this seasonal fair.

## Commons images

Searches (File namespace, 2026-11-23): `Luna Park Fréjus`, `lunapark frejus`, `fête foraine Fréjus`, `fête foraine Saint-Aygulf`, `intitle:Frejus manège`, ride-name + Fréjus variants — **no file pages with subject fit** for the park or individual roster rides. Wikidata `Q122973762` has no `P18`.

**Result:** zero imports; official site poster JPEGs are not Commons-eligible.

## Manufacturer (nonblocking)

Official pages omit constructeur. Discovery-only leads from prior `paca-mfr` pass — **not applied** per assignment (no Coasterpedia/RCDB OEM):

| Lead | Attractions | Unblock |
|------|-------------|---------|
| `top-fun` | Magic Mountain | Fairground primary naming manufacturer or coordinator org |
| `wisdom-industries` / Gravity Group | Gravity | Operator plate photo or Wisdom primary |
| `sobema` | Shaker | Sobema primary or trade registry |
| `reverchon-industries` vs Beijing Jiuhua | Crazy Mouse | Conflicting secondary; needs plaque/sign |
| Assorted forain OEM | Remaining flats | Per-ride constructor on official or municipal inspection docs |

See also `.oadb-agent/research-notes/fr-zero-mfr-misc.md` (Fréjus section).

`pnpm validate:data` passed after owned edits.
