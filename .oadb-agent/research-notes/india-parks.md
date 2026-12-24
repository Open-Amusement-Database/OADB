# India Parks Research Notes (2026-12-02)

## Scope Summary

- Total India parks covered in this pass: 40 (28 existing draft records enriched and set to `draft: false`, 11 newly added major dry or hybrid parks set to `draft: false`, and 1 existing non-park record, `Heritage Square` `q28178720`, retained as `draft: true` with sourced explanation).
- Prerequisite India display mapping: `IN: 4` added to `firstLevelAdminLevelByCountry` in `src/lib/entity-display.ts` (`ab466fc07`).

## Nonblocking Data Gaps and Conflicts Identified

1. **Wonderla Bhubaneswar (`wonderla-bhubaneswar`) and Wonderla Chennai (`wonderla-chennai`)**:
   - Newly built mechanical flat/thrill rides marketed only with generic ride-type labels or awaiting post-opening technical attribution (outside Wonderla Chennai's relocated `Tanjora` / former `Lightning` coaster from `q6855278`) may need exact manufacturer and model confirmation once operator disclosures or RCDB entries publish further specs.
2. **VGP Universal Kingdom (`q7906908`): Balloon Race (`drayton-manor-balloon-race.json`)**:
   - Conflicting manufacturer attribution exists across sources (Okamoto vs. Zamperla) and was preserved as a documented conflict on the attraction record.
3. **Worlds of Wonder (`q25212072`)**:
   - Dry amusement park zones (`Road Show` and `La Fiesta`, 19 rides) remain `sbno` indefinitely since March 2020 while `WOW Water Park` and `Formula 11 Karting` operate.
   - `File:Worlds_Of_Wonder_amusement_park.jpg` failed Wikimedia Commons creator attribution validation; `File:Wow_noida.jpg` was imported instead with `suitableHeroImage: false` (gate signage closeup).
4. **Aqua Imagicaa (`q48727039`, `amaazia-q48727039.json`)**:
   - `File:Amaazia_Imagicaa_DJI_2017.jpg` original exceeded the 15 MB upload limit; a `2560x1664` downscaled derivative was imported via the Wikimedia Commons fallback (`6883fdb7-cf64-4df2-ae1b-5c1d8bb23bee`).
   - Originally planned indoor FEC/snow/dry wings never materialized as an operating amusement park; the facility operates strictly as a water park rebranded from `Amaazia Water Park` to `Aqua Imagicaa` on `2023-03-01`.
5. **Parks without Eligible Wikimedia Commons Photos**:
   - Published without `imageIds`: `Fantasy Land` (`q107657112`), `Tikuji-ni-Wadi` (`q7801984`), `Della Adventure Park` (`della-adventure-park`), `Wonderla Bhubaneswar` (`wonderla-bhubaneswar`), `Kishkinta` (`q3197463`), `EVP World` (`q18712212`), `Maharaja Theme Park` (`q19893488`), `Appu Ghar Delhi` (`q2722311`), `Fun N Food Village` (`fun-n-food-village`), `Funcity` (`funcity-chandigarh`), and `Rose Valley Amusement Park` (`q28180204`).
6. **Unverified Per-Ride Specs**:
   - Exact cm height limits and per-flat-ride manufacturers were left omitted rather than inferred where operators publish only general height/age ticket bands (e.g., Ramoji Film City, Jalavihar, Accoland, Fun N Food Village, Funcity) or post-relocation technical specs (e.g., Adventure Island flat rides and Rose Valley Amusement Park powered coaster manufacturer).

## Deferred Tier 2 Regional Park Leads (Not Added in This Pass)

1. **Aatapi Wonderland** (Ajwa, Vadodara, Gujarat): 70-acre PPP theme and water park (`operating`, includes Batwing Coaster on RCDB).
2. **Ajwa Fun World & Resort** (Ajwa, Vadodara, Gujarat): established hybrid amusement and water park (`operating`, Italian Coaster, Flume Coaster on RCDB).
3. **Pink Pearl The Fun City** (Jaipur, Rajasthan): hybrid amusement, go-karting, and water park (`operating`, Thunder Coaster on RCDB).
4. **Haailand** (Chinakakani, near Vijayawada/Guntur, Andhra Pradesh): Southeast Asian / Buddhist-themed hybrid amusement and water park with indoor coaster (`operating`).
5. **Nicco Jubilee Park** (Jamshedpur, Jharkhand): amusement rides and splash zone co-managed with Nicco Group inside Jubilee Park (`operating`).
6. **Nicco Park (Bhubaneswar, Odisha)**: dry amusement park with SBNO steel coasters (`closed` / `defunct`, post-Cyclone Fani redevelopment plans).
7. **Kanha Fun City** (Bhopal, Madhya Pradesh): hybrid dry and water amusement park (`operating`).
8. **Ocean Park** (Gandipet, Hyderabad, Telangana): hybrid water and dry amusement park (`operating`).
9. **Mount Opera** (Batasingaram, near Hyderabad, Telangana): hybrid amusement and water theme resort (`operating`).
10. **Jurasik Park Inn** (Sonipat, Haryana): hybrid water park, dry rides (incl. Roller Coaster), go-karting, and animatronic dinosaur zone (`operating`).
11. **Appu Ghar (Pune / Nigdi, Maharashtra)**: regional amusement park (verify current operational vs. closed status before adding).
