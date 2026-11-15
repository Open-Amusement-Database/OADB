# Samba Balloon, Victorian Gardens — completion report

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/samba-balloon-victorian-gardens.json` (new)
- `src/content/parks/victorian-gardens-q7927217.json` (updated)
- `.oadb-agent/research-notes/wikipedia-balloon-16.md` (new)
- `.oadb-agent/research-archive/wikipedia-installations/balloon-16-report.md` (new)

The coordinating chat additionally authorized the existing park lifecycle correction. No other shared entities, schemas, images or assets changed. No staging or commits performed. Concurrent changes preserved.

## Coverage and evidence

- Park lifecycle applied: `src/content/parks/victorian-gardens-q7927217.json` status changed from operating to defunct; added public opening in 2003 and closure in 2019 (final operating season, not a permanent-closure announcement date). Official archived About Us supports 2003; CentralPark.com confirms 2003–2019 operation and non-reopening, and Wollman Rink coverage corroborates subsequent uses. Preserved ID `q7927217`, `draft: true`, Wikidata ID, slug, name and address. No exact last operating day asserted.

- Identity applied: official name **Samba Balloon**, discovery alias Samba Balloons; park `q7927217`, Victorian Gardens at Wollman Rink, Manhattan. Official 2014 ride page: https://web.archive.org/web/20140705041602/http://victoriangardensnyc.com/rides/08.html . Archive HTML successfully read through Python after browser cache failure.
- Manufacturer/variant applied: existing `zamperla` and `zamperla-samba-balloon-8`. Official photo https://web.archive.org/web/20140723111334/http://victoriangardensnyc.com/rides/images/8-samba-balloon.jpg visually inspected: eight balloon vehicles, compact rotating geometry, outdoor setting. Official park history identifies Zamperla as supplier: https://web.archive.org/web/20160304035617/http://victoriangardensnyc.com/about-us.asp . Matches https://www.zamperla.com/product/samba-balloon8 . No missing shared dependency.
- Status applied: removed from this site. https://www.centralpark.com/things-to-do/attractions/victorian-gardens/ confirms permanent park closure after 2019; https://www.centralpark.com/things-to-do/attractions/wollman-rink/ confirms replacement summer uses. This is site-scoped, not a claim of scrapping.
- Dates/history: operation documented by 2012 in local report https://nyclovesnyc.blogspot.com/2012/06/victoria-gardens-amusement-park-in.html and on official 2014 page. Exact opening/closure, modifications and subsequent relocation not found. No lifecycle dates invented; history remains empty and uncertainty is in the record.
- Specifications: eight vehicles and rider-controlled basket rotation supported. Installation capacity, dimensions, speed, duration and height limits not found after official historical/current pages, manufacturer catalog and historical/local fallbacks. Current catalog maxima not copied to this ride.
- Official links retained in sources; schema has no attraction website field. https://www.victoriangardensnyc.com/rides/ lists the distinct Rainbowheel/Fiesta Balloon Ferris wheel; no conflation.
- Commons: targeted ride/park searches found the general park photo https://commons.wikimedia.org/wiki/File:Victorian_Gardens_amusement_park.jpg . Connected read-only inspector verified Beyond My Ken, CC BY-SA 4.0, JPEG 2113×1665, 928645 bytes, SHA-1 265542638e1bfbcdf4220b7a16bf0e4265398cfc. Actual visual review was blocked by direct page/API/original access failures. No image imported or linked. Archived official photo inspected locally only, not licensed for import.

## Discovery and fallback coverage

Opened English discovery https://en.wikipedia.org/wiki/Balloon_Race_(ride) and available major-language translations https://de.wikipedia.org/wiki/Samba_Balloon , https://fr.wikipedia.org/wiki/Balloon_Race , https://nl.wikipedia.org/wiki/Luchtballonnencarrousel . These provide type context, no additional ride dates. Manufacturer-home-language https://it.wikipedia.org/wiki/Zamperla led to the archived official park page. English local historical reporting and Italian Parksmania-targeted searches checked; no extra installation facts established. Kirmes & Park Revue historical Yumpu lead https://www.yumpu.com/en/document/view/23332876/kirmes-park-revue-english-flying-visit-usa-vorschau/43 was blocked by a robot challenge and not used as factual evidence. Coasterpedia/RCDB snippets were discovery only; no restricted database extraction or systematic reuse was performed. No Nominatim requests.

## Checks and limitations

`pnpm check` passed: Astro 115 files, zero errors/warnings/hints; data validation 6641 entries across 15 collections. Initial sandbox run failed to write generated caches; rerun with approved worktree access passed. Existing empty contributors-directory loader notice is unrelated. Reviewed new record, references and scoped diff; `git diff --check` passed. New-file whitespace/JSON checked separately. The shared park status follow-up is now resolved and removed from the backlog; the image-access limitation remains. Exact ride dates and specifications remain explicitly unknown in the database.

Park lifecycle follow-up validation: `pnpm check` passed again (115 Astro files, zero errors/warnings/hints; 6684 entries across 15 collections). Reviewed the park diff and `git diff --check` passed. No staging or commits.
