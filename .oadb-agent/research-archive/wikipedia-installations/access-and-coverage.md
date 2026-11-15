# Wikipedia installation audit

Started 2026-11-15. Branch: codex/wikipedia-ride-installations. In progress; inventory.json contains the candidate models, installation queue and research chat IDs.

## Access and reuse

Inspected https://en.wikipedia.org/robots.txt and https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use on 2026-11-15. Article pages allow low-rate reading; general /w/ and /api/ crawling is disallowed. Wikipedia content is CC BY-SA 4.0; retain exact page URLs for attribution and independently corroborate factual leads. Paraphrase prose; media needs separate Commons eligibility review. Direct urllib returned 403; normal browser reading succeeds. No wholesale article copying into records.

## Discovery

Seeds: https://en.wikipedia.org/wiki/Category:Amusement_ride_models_by_name (54 entries read via browser), https://en.wikipedia.org/wiki/List_of_amusement_rides, https://en.wikipedia.org/wiki/Category:Types_of_roller_coaster and https://en.wikipedia.org/wiki/Category:Mass-produced_roller_coasters. Generic ride types and individual-installation category members need scope review; the working model list is provisional. Available major-language translations are in scope, prioritizing manufacturer home languages and enthusiast communities.

Balloon Race and its four linked translations have been inspected: English, German, French, Dutch and Indonesian. They yield 36 candidate park-scoped installations. Flik's Flyers and Inside Out Emotional Whirlwind share an identity-reconciliation task; Kennywood and Idlewild are distinct park installations. French Carowinds name Boots' Ballon Race needs reconciliation with Flying Ace Balloon Race. Model pages and installation facts are discovery leads, not assertions of present-day operation.

Final reports and unresolved notes must be preserved outside this ignored scratch directory before worktree cleanup. Remaining models, queued installations, validation, per-chat commits, merge and cleanup are unfinished.
