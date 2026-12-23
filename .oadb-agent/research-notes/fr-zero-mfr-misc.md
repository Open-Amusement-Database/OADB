# Zero-manufacturer misc parks (2026-11-23)

Futuroscope, Luna Park Fréjus, and five thin/defunct Paris-region parks. Ledger: `.oadb-agent/research-runs/fr-2026-11-23/zero-mfr-misc.json`.

## Applied (5 links)

| Attraction | Manufacturer | Evidence |
|------------|--------------|----------|
| Objectif Mars | `intamin` | [Intamin opening post](https://www.intamin.com/2020/06/13/opening-of-objectif-mars/) |
| Hydro Dynamo | `art-engineering` | [Wild Swing customer list](https://artengineering.de/en/produkte/attraktionen/karuselle/wild-swing/) |
| L'Ascenso-fusée | `preston-barbieri` | [Wikipedia Futuropolis table](https://fr.wikipedia.org/wiki/Futuroscope) + [Mini Tower product](https://www.prestonbarbieri.com/rides-bumper-cars/family-rides/mini-tower/) |
| Les Ailes de Vinci | `zamperla` | [Wikipedia Futuropolis table](https://fr.wikipedia.org/wiki/Futuroscope) + [Magic Bikes product](https://www.zamperla.com/product/magic-bikes6) |
| Pomme (Les Poussins) | `pinfari` | [Wikipedia coaster table](https://fr.wikipedia.org/wiki/Les_Poussins,_Parc_de_la_Citadelle) |

Coverage after pass: Futuroscope **4/40**, Les Poussins **1/8**; Fréjus and defunct parks unchanged at 0.

## Futuroscope — blocked / not applied

| Entity | Gap | Evidence checked | Next step |
|--------|-----|------------------|-----------|
| Gyrotour | `intamin` cited in secondary guides only | [Park chronology PDF](https://scolaires.futuroscope.com/sites/default/files/2023-01/L%27histoire%20du%20Futuroscope%20-%20chronologie%20comment%C3%A9e.pdf); no Intamin project page | Intamin historical tower reference or park primary |
| L'Extraordinaire Voyage | Dynamic Attractions flying theater | Amusement Today May 2017 industry preview | Create `dynamic-attractions` org when coordinator ready |
| La Rivière des Bûcherons | Zamperla kiddie flume | Official page + trade blogs; no zamperla.com Futuroscope cite | Zamperla openings/news primary |
| Futuropolis Heege flats (Gravity, Balancier, Turbo Splash, Centrifugeuse, As du Ciel) | Heege product families | Wikipedia Futuropolis table | Create `heege-freizeittechnik` org |
| Dynamic simulators (Arthur 4D, Vienne Dynamique, Chasseurs de Tornades, …) | Custom / multi-vendor | Official pages | OEM press or Gestev/Dynamic Attractions primary |
| Danse avec les Robots | RoboCoaster | Official page | KUKA/Baracuda primary if org exists |

## Luna Park Fréjus — blocked

Official [attractions-manèges](https://lunaparkfrejus.fr/attractions-maneges/) page lists ride posters and thrill scores only — no constructeur. Prior paca-mfr discovery leads (Top Fun Magic Mountain, Sobema Shaker, Wisdom Gravity, Reverchon vs Beijing Crazy Mouse) remain **not applied** until fairground primary or coordinator orgs exist.

## Defunct thin parks — not applied

| Park | Notes |
|------|-------|
| Magic-City, Luna Park Paris | [Wikipedia](https://fr.wikipedia.org/wiki/Magic_City_(Paris)) / [Luna Park Paris](https://fr.wikipedia.org/wiki/Luna_Park_(Paris)) roster without constructor column; early 1900s scenic railways and walkthroughs |
| American Park | [Wikipedia](https://fr.wikipedia.org/wiki/American_Park_(Marseille)) names Tickler-type coasters; no OEM |
| Planète magique | Custom interactive/kinetic rooms ([Wikipedia](https://fr.wikipedia.org/wiki/Plan%C3%A8te_magique)); no mechanical OEM |
| Les Poussins (7 other flats) | Wikipedia prose only; no constructor table rows |

`pnpm validate:data` passed after owned edits.
