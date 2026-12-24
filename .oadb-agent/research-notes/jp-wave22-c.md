# Japan wave22-c — research backlog

Checked 2026-11-28. All three assigned parks are **defunct** former 遊園地.

## Coordinator / dependency requests

- **q11352956 Ichibata Park — operator:** Link `operation` to **Ichibata Electric Railway** (一畑電気鉄道) once an organization record exists. Japanese Wikipedia operator field; Wikidata Q192974.
- **q11354852 Miyoshi Rich Land — OSM hierarchy:** Prior record used Hiroshima OSM relation in error. Coordinates and hierarchy now corrected to Aichi/Miyoshi from Wikipedia successor-site address; coordinator should run `pnpm location:parks` on `miyoshi-rich-land-q11354852` for a verified OSM feature URL.
- **q11354852 Miyoshi Rich Land — operator:** Wikipedia cites **Ibigawa Kōgyō** (揖斐川工業) management; organization record needed for `operation`.
- **q11319824 Tengu Land — operator:** KK Sugita Tourism / Ōtone Drive-In era; no organization on file.

## q11354852 Miyoshi Rich Land — attraction inventory

- **Outcome:** No named mechanical rides added. Wikipedia documents flow pool, skating rink, bowling (104 lanes), and game arcade rather than a ride roster.
- **Next step:** If primary sources name specific 遊具 on site, add as `activity` attractions; otherwise treat leisure facilities as out of ride-inventory scope.

## q11319824 Tengu Land — attraction gaps

- Opening date **notFound** in eligible sources.
- Community sources mention coin-operated figures and tokusatsu photo boards; omit without corroboration beyond enthusiast blogs.

## q11352956 Ichibata Park — remaining roster / image

- Wikipedia also lists **Amazon Pavilion** (アマゾン館) and **rest house**; not yet added (exhibit vs amenity classification).
- On-site **zoo** (lion, tiger, elephant) not modeled as separate attractions.
- **Commons image blocked:** `File:Ichibata Park Aerial Photograph 1976.jpg` — `pnpm image:commons --apply` failed (incomplete license metadata). Coordinator/importer fix or manual license completion on Commons.

## q11319824 / q11354852 — images

- Commons search: no eligible park-level images imported for Tengu Land or Miyoshi Rich Land.
