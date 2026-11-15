# Balloon Race at Knoebels — enrichment report

Checked 2026-11-15. Worktree: /Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb; branch codex/wikipedia-ride-installations.

## Exact changed files

- src/content/attractions/balloon-race-knoebels.json (new)
- .oadb-agent/research-notes/wikipedia-balloon-26.md (new)
- .oadb-agent/research-archive/wikipedia-installations/balloon-26-report.md (new)

No image, shared model, organization, park, schema, or taxonomy files changed. Existing park q3198042 and its draft flag are preserved. Reused zamperla and zamperla-balloon-race. No missing dependencies. No staging or commits performed.

## Evidence and outcomes

- Identity/current status/official links: confirmed by https://knoebels.com/ride/balloon-race/ and https://knoebels.com/rides/ (current listing; operating means continuing attraction, not open every day).
- Opening: 1992 confirmed by official directory and contemporary May 1992 Carousel News & Trader page 8: https://carouselhistory.com/wp-content/uploads/2017/06/Carousel-News-and-Trader-May-1992.pdf#page=8. No exact day established.
- Manufacturer/model family: confirmed independently of Wikipedia by B. Derek Shaw's PACE training report, Amusement Today January 2018 page 16: https://amusementtoday.com/backissues/AT-JANUARY-2018-LowFinal.pdf#page=16. Identifies the Knoebels ride as Zamperla Balloon Race. Classification: model family, no custom flag or exact variant.
- Specifications: official ride page supports 9 rpm, 28 feet 10 inches (8.7884 m, rounded 8.79), 2:15 duration (135 seconds). Contemporary 1992 report supports four adults per basket. Height and rpm retained in prose because no appropriate dedicated flat-ride fields exist; no schema changes needed.
- History: opening applied. No supported closure, relocation, renaming, or major modification found in official/current and historical sources; none invented. No separate park district identified.
- Height restrictions: conflicting parsed official displays, withheld; backlog retained.
- Total capacity/exact variant: unresolved, family mapping retained. Coasterpedia's 32-rider lead not promoted to fact.
- Images: notFound after exact name web/Commons searches and inspection of https://commons.wikimedia.org/wiki/Category:Knoebels and https://commons.wikimedia.org/wiki/Category:Balloon_Race_(ride). No eligible subject-specific candidate, no import or asset paths.

## Discovery and language checks

https://fr.wikipedia.org/wiki/Balloon_Race supplied the installation lead. Read linked English https://en.wikipedia.org/wiki/Balloon_Race_(ride), German https://de.wikipedia.org/wiki/Samba_Balloon and Dutch https://nl.wikipedia.org/wiki/Luchtballonnencarrousel. These type-level articles do not establish the Knoebels manufacturer. No Italian translation was listed; targeted Italian/Zamperla searches yielded no installation-specific manufacturer page. Also checked park articles https://en.wikipedia.org/wiki/Knoebels_Amusement_Resort, https://de.wikipedia.org/wiki/Knoebels_Amusement_Resort and https://fr.wikipedia.org/wiki/Knoebels; English lists 1992 but manufacturer unknown. The independent local trade reporting resolves manufacturer identification.

## Access and reuse

No systematic third-party database extraction. Coasterpedia search results were discovery only; no database values copied. Official pages and two trade articles were read for limited factual research, paraphrased and attributed. The web reader rejected the PDFs for size; downloaded publicly accessible originals and extracted relevant pages locally using pypdf. Direct shell access to Knoebels hit Cloudflare; the web reader successfully returned the public pages. Commons categories were inspected only; no image downloaded/imported. No Nominatim requests.

## Checks

pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6654 entries across 15 collections. Content sync reported the existing empty contributors-directory warning. git diff --check passed; reviewed new attraction diff for source attribution, identity and valid references. Both research Markdown files are gitignored by repository policy and exist locally; coordinator must explicitly include them if archival tracking is desired.
