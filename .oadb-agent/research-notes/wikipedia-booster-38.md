# Ghost Rider / Booster — travelling Rüdiger / Löffelhardt unit

Checked 2026-11-15. Research preserved; content application blocked. Full coverage and source ledger: `../research-archive/wikipedia-installations/booster-38-report.md`.

## Missing representation

The subject is the 1998 HUSS Booster travelling unit, reported serial 87895, originally Rüdiger (Graz, Austria), subsequently Dirk Löffelhardt (Germany). It is separate from Kieppi / Ghost Rider (2), the former Linnanmäki installation. The [German Wikipedia installation table](https://de.wikipedia.org/wiki/Booster_(Fahrgesch%C3%A4ft)) and [onride inventory](https://onride.de/viewtopic.php?t=79624) distinguish them. The [operator site](https://schausteller-loeffelhardt.de/index.html) offers event hire; the [official Blasheimer Markt site](https://blasheimermarkt.de/) names Ghost Rider / Dirk Löffelhardt for 3–6 September 2026. These establish a travelling identity, not a permanent park.

`zBaseAttraction.parkId` in `src/content/schemas.ts` is mandatory; Studio resolves it to `parks`, and public attraction routes require that park. An operator, depot, city, country, or temporary fair appearance is not a truthful substitute. No park dependency or attraction was created. Unblock only with evidence of an actual park-scoped installation of this unit, or separately authorized support for travelling attractions. Existing optional `eventIds` does not remove the park requirement. No schema change is proposed here.

## Unapplied factual subset and unresolved precision

- The source ledger preserves the original Booster name, 1998 manufacture, Rüdiger ownership through 2012, Löffelhardt operation from 2013, winter 2015/2016 retheming, HUSS Booster family classification, 32 seats in 16 gondolas, and the official website. All remain unapplied because the identity has no valid park parent. Reuse `huss-park-attractions` and `huss-booster-original` (parent `huss-booster`), created concurrently by the shared model owner and re-read during final review. Do not substitute Booster Revolution or create a prototype-specific model.
- Exact first operation needs contemporary evidence. [Kirmesforum, 30 October 2004](https://www.kirmesforum.de/threads/firma-r%C3%BCdiger.672/) recalls a Klagenfurt premiere in 1998. Search results also produce an October 1998 date and a conflicting Hamburg-premiere claim. Neither exact date nor venue is established sufficiently. Next step: locate the cited Kirmes & Park Revue 11/1998 report or a contemporary operator/manufacturer record.
- Installation dimensions remain conflicting: [Ride-Index](https://ride-index.de/2005/05/19/ghost-rider-loeffelhardt/) reports 23 × 23 × 10 m; [Polypweb](https://www.polypweb.eu/viewtopic.php?t=3102) reports 23 × 23 × 11 m and a smaller replacement surround from 2022. Both give 140 kW. The latter modification and a March 2016 Aachen debut need independent corroboration before treating them as settled history. Next step: dated operator technical plan; distinguish machinery height, decorative height and current footprint.
- Precise present physical location and actual operation on the check date are unknown. A 2026 official booking and current hire page support continued touring availability, not a live operating status at a named site. Next step: dated operator tour/appearance evidence if a current location is needed.

## Commons image follow-up

[Booster Commons category](https://commons.wikimedia.org/wiki/Category:Booster_(HUSS_Park_Attractions)) exposes these possible historical travelling-unit photographs:

- https://commons.wikimedia.org/wiki/File:Picswiss_BS-55-31.jpg
- https://commons.wikimedia.org/wiki/File:Picswiss_BS-55-32.jpg
- https://commons.wikimedia.org/wiki/File:Picswiss_BS-55-79.jpg

File pages failed through browsing (cache miss) and direct metadata-page requests (HTTP 403). No actual image or canonical license was inspected; no candidate is approved for this specific unit. The category also includes Kieppi, which belongs to the other ride. Coordinator next step: inspect the three file pages and images, identify the operator/unit from visible details, verify license/creator, then decide whether any is suitable. Imports and shared image records remain coordinator-owned; no binary downloads or imports were attempted.
