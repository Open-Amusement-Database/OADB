# Mexico parks

Publication blockers left after the 6 December 2026 enrichment. Nominatim was used as one sequential local process, at most one request per second, with responses cached in `.oadb-agent/nominatim-cache.json` and User-Agent `oadb-location-enrichment/1.0`. The public usage policy was read the same day.

## Bosque Mágico (`q112334574`)

- Gap: no coordinate inside the former ride park.
- Evidence: ABC Noticias, 22 August 2022, last operating day 28 August 2022 in Guadalupe (https://abcnoticias.mx/local/2022/8/22/bosque-magico-cierra-en-una-semana-169402.html). RCDB gives Av. Eloy Cavazos S/N, next to La Pastora zoo (https://rcdb.com/4781.htm). Nominatim name searches returned the city of Guadalupe or the larger Gran Parque Ecológico La Pastora, not the ride footprint.
- Next step: a mapped polygon, surveyed entrance, or dated aerial that places the ride area on Eloy Cavazos beside the zoo. Then set `draft` to false. The legal operator was also unnamed in the communiqué.

## Feria Anita Nueva Aventura (`anita-nueva-aventura-ciudad-juarez`)

- Gap: no sourced coordinates.
- Evidence: Net Noticias, 24 April 2026, places the operating park at Calle Ramón Rayón and Bulevar Juan Pablo II (https://netnoticias.mx/juarez/atencion-cumpleaneras-y-novias-las-anitas-aclara-situacion-de-bodas-y-xv-anos). Nominatim searches for the park name and that intersection returned no feature. The two named streets' geocoded segments are not at the same point.
- Next step: an operator page, map, or OSM feature that pins the entrance. Then set `draft` to false.

## Boomerang (`q4943492`)

- Gap: the draft ride at Six Flags Mexico is named Boomerang from an OSM way, while the English Wikipedia ride list calls that installation Batgirl Batarang, opened in 1988 as a Vekoma Boomerang.
- Next step: confirm the current name from the park before publishing the ride.
