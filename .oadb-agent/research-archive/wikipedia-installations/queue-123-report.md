# Queue 123 — Vertigum at Terra Mítica

Checked 15 November 2026 on codex/wikipedia-ride-installations. Supported subset applied; product classification unresolved.

## Exact changed files

- src/content/attractions/vertigum-terra-mitica.json
- .oadb-agent/research-notes/wikipedia-queue-123.md
- .oadb-agent/research-archive/wikipedia-installations/queue-123-report.md

All three new. No shared records/assets edited, staging or commits. Reused park q735257 and organization zamperla. No Roma region exists; retained area in description without creating a shared dependency.

## Applied evidence and coverage

- Identity: absent ride added as vertigum-terra-mitica, draft false, Roma area, mouse-themed gondola with circular motion. https://www.terramitica.com.es/atraccion/vertigum/ supports description but is treated as a third-party guide, not official/current evidence.
- Status: removed. https://www.lamardeparques.es/foro/viewtopic.php?start=15&t=68552 post #20 dated 6 November 2024 reports removal without relocation; current official https://www.terramiticabenidorm.com/atracciones/ omits it while listing remaining Roma rides. No closure date inferred from observation date.
- Opening/manufacturer: https://fr.wikipedia.org/wiki/Terra_M%C3%ADtica lists 2000 and Zamperla, also listed by https://coasterpedia.net/wiki/Terra_M%C3%ADtica. Year precision only; primary corroboration still sought.
- Model: unknown. Coasterpedia names Crazy Bus but no independent installation-specific attribution corroborates it. https://www.zamperla.com/product/crazy-bus supports family motion/customizable theming only. Reuse existing zamperla-crazy-bus if corroborated; no new dependency required. Generic French flying-carpet label insufficient to choose a manufacturer product.
- Specifications: historical 110 cm minimum applied from https://terramiticafans.wixsite.com/html/quienes-somos1-caqp with accompanying-minors qualification retained in source description. Capacity, dimensions, speed, cycle time not found; modern catalog specifications excluded. No supported track geometry to encode.
- History: exact opening/closure, modification dates, renaming and destination after removal not found. No unsupported transitions entered.
- Official links: official directory in sources; no surviving official ride-specific page found.
- Images: name search and park Commons category inspected, including its 25-file list and coaster subcategory. https://commons.wikimedia.org/wiki/Category:Terra_M%C3%ADtica yielded no identifiable Vertigum candidate; no File URL/provenance to hand off and no imports/downloads performed.

## Search coverage and access/reuse

Opened discovery https://fr.wikipedia.org/wiki/Tapis_volant_(attraction) and park Wikipedia editions FR, ES, EN, IT, DE, CA, NL. French gives manufacturer/year; English mouse-gondola description; Italian and Catalan Roma listing; Dutch name only; current Spanish article and German coaster-focused article add no specific identification. Translations are not independent evidential origins. Italian/manufacturer searches plus official Zamperla catalog did not yield an installation-specific reference. Local sources: Terra Mítica Fans, La Mar de Parques, third-party guide. Historical Callejeando travel guide blocked by verification; La Mar de Parques manufacturer-list page failed timeout/403, so search snippets were not imported as evidence. Separate removal discussion opened successfully.

Single scoped Coasterpedia consultation, no systematic extraction. https://coasterpedia.net/robots.txt permits general reference/search use while disallowing training crawlers; model retained only as discovery lead. No bulk database extraction or Nominatim. No schema changes.

## Validation

pnpm check passed: Astro checked 115 files with 0 errors, warnings or hints; data validation passed for 6,779 entries across 15 collections. Initial sandbox attempt could not write generated Astro caches; rerun with approved worktree write access succeeded. Reviewed the new attraction diff for identity, reference integrity and evidence limits. Research files are under the ignored .oadb-agent directory and must be explicitly included by the coordinator if desired.
