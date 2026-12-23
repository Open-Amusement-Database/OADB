# Disneyland Park (`q2313567`) — WDI + manufacturer enrichment

## Applied (2026-11-23, `dlp-wdi` worker)

Walt Disney Imagineering linked via `companiesInvolved` (role `designer`) unless hardware `manufacturerIds` already assigned. Hardware manufacturers added only where FR/EN Wikipedia names a constructor alongside WDI.

| Entity | WDI | New `manufacturerIds` | Key source |
|--------|-----|----------------------|------------|
| `phantom-manor` | designer | `vekoma` | https://fr.wikipedia.org/wiki/Phantom_Manor |
| `pirates-of-the-caribbean` | designer | `intamin` | https://fr.wikipedia.org/wiki/Pirates_of_the_Caribbean |
| `peter-pans-flight` | designer | `zamperla` | https://fr.wikipedia.org/wiki/Peter_Pan%27s_Flight |
| `its-a-small-world` | designer | `intamin` | https://fr.wikipedia.org/wiki/It%27s_a_Small_World |
| `les-voyages-de-pinocchio` | designer | — | https://fr.wikipedia.org/wiki/Les_Voyages_de_Pinocchio |
| `blanche-neige-et-les-sept-nains` | designer | `mack-rides` | https://fr.wikipedia.org/wiki/Snow_White%27s_Scary_Adventures |
| `buzz-lightyear-laser-blast` | designer | `sansei-technologies` | https://fr.wikipedia.org/wiki/Buzz_Lightyear_Laser_Blast |
| `orbitron` | designer | `zamperla` | https://fr.wikipedia.org/wiki/Orbitron |
| `autopia` | designer | `zamperla` | https://fr.wikipedia.org/wiki/Autopia |
| `star-tours-the-adventures-continue` | designer | — | https://en.wikipedia.org/wiki/Star_Tours_%E2%80%93_The_Adventures_Continue (Thales manufacturer not linked — no org policy change) |
| `big-thunder-mountain` | designer | (kept `vekoma`) | https://fr.wikipedia.org/wiki/Big_Thunder_Mountain |
| `star-wars-hyperspace-mountain` | designer | (kept `vekoma`) | https://fr.wikipedia.org/wiki/Space_Mountain_(Disneyland_Paris) |
| `indiana-jones-et-le-temple-du-peril` | designer | (kept `intamin`) | https://fr.wikipedia.org/wiki/Indiana_Jones_et_le_Temple_du_P%C3%A9ril |
| `q3234087` (Les Mystères du Nautilus) | designer | — | https://fr.wikipedia.org/wiki/Les_Myst%C3%A8res_du_Nautilus |
| `dumbo-the-flying-elephant` | designer | (kept `zamperla`) | https://fr.wikipedia.org/wiki/Dumbo_the_Flying_Elephant |
| `casey-jr-le-petit-train-du-cirque` | designer | (kept `vekoma`) | https://en.wikipedia.org/wiki/Casey_Jr._Circus_Train |

Heights/history added where sourced: `star-tours-the-adventures-continue` (102 cm min, opened 2017-03-26); opening history on several dark rides; `autopia` heights unchanged (HCP already applied).

## Remaining gaps

- **Mad Tea Party / Alice's Curious Labyrinth / Le Pays des Contes de Fées / Disneyland Railroad / Main Street Vehicles / Thunder Mesa Riverboat / show buildings** (arcades, La Tanière du Dragon, Princess Pavilion, etc.): need per-attraction FR Wikipedia or Disney history pages naming Imagineering before WDI link.
- **Thales Training & Simulation** (Star Tours simulator hardware): org creation blocked for workers — log if coordinator adds org.
- **Giovanola** subcontract on Indiana Jones: optional `companiesInvolved` once org exists (`fr-enrich-dlp.md`).
- **Commons 429**: still blocked for batch Phantom Manor / Hyperspace imports (`fr-enrich-dlp.md`).

## Not investigated this pass

Disney Adventure World (`q764906`) and non-ride inventory (shows, seasonal events) — out of worker scope.
