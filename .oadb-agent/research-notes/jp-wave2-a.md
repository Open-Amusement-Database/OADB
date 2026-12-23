# Japan wave2-a backlog — Nagashima Spa Land & Hirakata Park

## Inventory reconciliation (2026-11-28)

| Park | Before | After | Official source |
|------|-------:|------:|-----------------|
| Nagashima Spa Land (`q2496699`) | 2 | 57 | [Thrills](https://www.nagashima-onsen.co.jp/spaland/attraction/thrill/index.html), [Enjoy](https://www.nagashima-onsen.co.jp/spaland/attraction/enjoy/index.html), [Kids Town](https://www.nagashima-onsen.co.jp/spaland/attraction/kidstown/index.html) |
| Hirakata Park (`q302897`) | 0 | 39 | [Attractions](https://www.hirakatapark.co.jp/attractions/) |

### Excluded with reason

- **Nagashima — ちびっこひろば (Kids Square):** listed on Kids Town directory as a fenced play yard, not a distinct ride (`kidstown01.html#kidssquare`). No record added.
- **Nagashima — Ultra Twister (`Q7880492`):** Wikidata item still points at Nagashima, but absent from the current official directory; treat as **removed** and add a defunct record only after corrobating closure date from eligible primary/historical sources (RCDB discovery: [Ultra Twister](https://rcdb.com/1412.htm)).
- **Hirakata — アクティビティ block** (pool, illumination, ski, seasonal gardens, XR arena, arcade): seasonal/programme or paid upsells outside the year-round アトラクション roster; not modelled as rides in this wave.

### Unresolved leads

- **Nagashima Wikidata item links** for Steel Dragon 2000, Arashi, Hakugei — Wikidata search/API rate limits blocked confident QID assignment; English Wikipedia titles exist but API access was throttled during the run.
- **Hirakata `4dking` slug** — official roster uses the attraction name「4Dキング」; generated URL `https://www.hirakatapark.co.jp/attractions/4dking/` should be verified on next pass (WordPress may use a different slug).

## Manufacturer dependency requests (org record needed)

| Ride(s) | Suggested org | Evidence (discovery → corroborate) | Blocker |
|---------|---------------|-------------------------------------|---------|
| Jet Coaster, Telecombat | **Meisho Amusement Machine** | Vintage Japanese coasters; Jet Coaster described as 1966 opening coaster on official enjoy page | No `meisho` org in `src/content/organizations/` |
| Giant Frisbee, Frisbee, Corkscrew | **HUSS Park Attractions** | Standard HUSS product names on official thrill list | `huss-park-attractions` exists but per-ride installation evidence not yet attached |
| Space Shot | **S&S Sansei / S&S Power** (distinct from S&S Worldwide?) | Official name matches S&S tower product family | Clarify corporate lineage vs existing `s-s-worldwide` |
| Chute the Chute | **Hopkins Rides** or **Reverchon** | Name matches Hopkins-style flumes common in JP imports | No Hopkins/Reverchon org for this install |
| Double Wild Mouse, Looping Star | **Meisho** or **Toboggan Coaster (Japan)** | RCDB discovery only | Need primary source per ride |
| Hirakata flat rides (Wave Swinger, Panic Racer, etc.) | **Zamperla**, **Mack**, **Senyo Kogyo** mix | Official pages omit manufacturer credits | Org exists for Zamperla/Senyo but installation-specific evidence not yet attached |

## Applied manufacturer IDs (orgs already in repo)

| Ride | `manufacturerIds` | Evidence |
|------|-------------------|----------|
| Steel Dragon 2000 | `d-h-morgan-manufacturing` | [Official specs](https://www.nagashima-onsen.co.jp/spaland/attraction/thrill/dragon.html) + [English Wikipedia](https://en.wikipedia.org/wiki/Steel_Dragon_2000) |
| Hakugei | `rocky-mountain-construction` | [Official listing](https://www.nagashima-onsen.co.jp/spaland/attraction/thrill/hakugei.html) + [RMC site project list](https://www.rockymtnconstructors.com/) |
| Arashi | `s-s-worldwide` | [English Wikipedia — Arashi](https://en.wikipedia.org/wiki/Arashi_(Nagashima_Spa_Land)) |
| Acrobat, Shuttle Loop | `bolliger-mabillard`, `schwarzkopf-gmbh` | Wikipedia + RCDB discovery on Shuttle Loop |
| Elf | `sansei-technologies` | [English Wikipedia — Elf](https://en.wikipedia.org/wiki/Elf_(Hirakata_Park)) |
| Red Falcon | `togo` | [English Wikipedia — Red Falcon](https://en.wikipedia.org/wiki/Red_Falcon_(Hirakata_Park)) |

## Commons images

| Subject | File | Image ID |
|---------|------|----------|
| Nagashima Spa Land (park) | [Nagashima Spa Land (2019-11-04).jpg](https://commons.wikimedia.org/wiki/File:Nagashima_Spa_Land_(2019-11-04).jpg) | `a7cae212-624b-4d71-9f60-bde343ca6b11` |
| Steel Dragon 2000 | [Steel Dragon 2000 (Nagashima Spa Land).jpg](https://commons.wikimedia.org/wiki/File:Steel_Dragon_2000_(Nagashima_Spa_Land).jpg) | `27b7502f-32ee-4ef4-a96a-34a233af3e76` |
| Hakugei | [Hakugei wideshot.jpg](https://commons.wikimedia.org/wiki/File:Hakugei_wideshot.jpg) | `c51bdd7c-5154-42f8-9e91-650f159b5ff8` |
| Hirakata Park | [Hirakata Park.jpg](https://commons.wikimedia.org/wiki/File:Hirakata_Park.jpg) | `c8adfc5c-d077-4b0f-8802-6ce8b46939d4` |

No eligible Elf (Hirakata) Commons file found at search time (`Hirakatapark3360.JPG` subject unclear without file-page review).

## Publication

Both parks set `draft: false`. Identity, geo, hierarchy, and inventory search outcomes documented in park `sources`. Operator/owner org relationships remain unset (nonblocking).

## Validation

`pnpm validate:data` — no errors referencing `q2496699` / `q302897` attractions after generation. Full `pnpm check` still fails on pre-existing unrelated `dondoko-forest-q114981552` schema issue (outside wave2-a ownership).
