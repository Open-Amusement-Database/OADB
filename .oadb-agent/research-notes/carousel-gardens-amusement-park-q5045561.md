# Carousel Gardens Amusement Park (`q5045561`) Research Backlog

Active unresolved follow-ups from the 2026-12-05 full inventory audit. Applied facts and documented source conflicts are recorded directly in the OADB JSON files.

## Unresolved attraction status and historical dates

- **Wacky Shack (`carousel-gardens-wacky-shack`, current status):** Confirmed operating on 2018-03-31 (`https://commons.wikimedia.org/wiki/File:New_Orleans_City_Park_31_March_2018_-_38.jpg`) and 2021-08-21 (`https://www.bannister.org/coasters/trips/2021/0821.htm`) and still mapped on OpenStreetMap (`https://www.openstreetmap.org/node/7058576109`), but omitted from the 2026 official Carousel Gardens page ("Featuring 17 attractions", 17 rides on the height-requirements table including Whirly Bird, `https://neworleanscitypark.org/visit-city-park/carousel-gardens-amusement-park/`).
  - **Next:** Obtain an independent 2025-2026 park visit report, aerial photo, or City Park statement confirming whether Wacky Shack remains open without a height requirement or was retired/removed after 2021.
- **Jack Rabbit (`carousel-gardens-jack-rabbit`, primary corroboration and opening year):** Currently corroborated by RCDB (`https://rcdb.com/2368.htm`) and Coasterpedia (`https://coasterpedia.net/wiki/Carousel_Gardens_Amusement_Park`) as a 1970s counter-clockwise kiddie steel coaster removed 1974-1976 and replaced by Bumper Cars.
  - **Next:** Search New Orleans Times-Picayune / States-Item archives or City Park historical records to corroborate opening year, exact removal date, manufacturer, and any relocation.
- **Carousel (`carousel-gardens-carousel`, post-Katrina reopening date and Spanish Fort predecessor):** NRHP #86000254 (`https://npgallery.nps.gov/GetAsset/6be4fb72-3180-4eab-8067-1f0886c4d128`) confirms 1948 installation from an amusement park about a mile away; Carousel News & Trader (April 2007) confirms the carousel remained under repair during spring 2007.
  - **Next:** Verify the exact post-Katrina reopening date of the antique carousel and, if Old Spanish Fort Amusement Park is added to OADB in a future Louisiana historical pass, record the 1910-1948 `parkId` relocation event on `carousel-gardens-carousel`.
- **Pre-Katrina Ferris Wheel and flat-ride installation dates:** Richard Bannister (`https://www.bannister.org/coasters/trips/2021/0821.htm`) notes the current Eli Bridge Big Eli No. 5 Ferris Wheel was purchased new during a post-Katrina renovation. Opening/installation years are also missing for `Bumper Cars`, `Coney Tower`, `Construction Zone`, `Fun Slide`, `Monkey Jump`, `Musik Express`, `Red Baron`, `Rockin' Tug`, `Scrambler`, `Slime Buckets`, `Tilt-A-Whirl`, `Umbrella Cars`, and `Whirly Bird`.
  - **Next:** Check Times-Picayune / City Park annual reports or FEMA grant records for exact purchase/installation years and whether a distinct pre-Katrina Ferris Wheel or other retired flat rides warrant separate former-attraction records.

## Unresolved ride manufacturers and models

- **Musik Express (`carousel-gardens-musik-express`):** Visual styling in `https://commons.wikimedia.org/wiki/File:New_Orleans_City_Park_31_March_2018_-_143.jpg` closely matches a Bertazzon 20-car Musik Express, but no installation-specific primary source confirms manufacturer.
  - **Next:** Confirm manufacturer plate or procurement/press documentation before assigning `bertazzon-3b` / `bertazzon-musik-express`.
- **Unresolved flat-ride manufacturers (`Fun Slide`, `Monkey Jump`, `Red Baron`, `Slime Buckets`, `Umbrella Cars`, `Whirly Bird`, and `Bumper Cars` arena):** Currently set to `rideModel: "unknown"` (with `Majestic Manufacturing` Wild Cat vehicles confirmed on `Bumper Cars`).
  - **Next:** Inspect manufacturer serial plates, Louisiana ride inspection records, or City Park procurement records to classify exact models (e.g. Hampton vs. Dalton for Umbrella Cars; SBF Visa vs. Zamperla for Monkey Jump; Whirly Bird manufacturer and ride type).
- **Coney Tower (`carousel-gardens-coney-tower`) exact Zamperla variant:** Mapped to `zamperla-family-tower-drop` family; exact seat-count variant (e.g. Jumping Tower 16) is not yet confirmed from installation documentation.
  - **Next:** Verify seat count and Zamperla model designation from park or manufacturer documentation.

## Attendance

- **Park-specific annual attendance (`q5045561`):** City Park Conservancy Form 990 (FY2025) reports revenue/expenses for Carousel Gardens and CPIA minutes report Celebration in the Oaks attendance (186,669 for the 2025 holiday season) and Carousel Gardens season pass counts (1,446 in Dec 2024), but no standalone annual visitor count for Carousel Gardens Amusement Park was found.
  - **Next:** Add `annualAttendance` if CPC/NOCPIA publishes standalone Carousel Gardens annual visitor totals.
