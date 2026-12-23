# Commons images

Search during entity enrichment or when images are requested, using current and historical names. Targeted factual corrections do not require image searches. No suitable image is an acceptable result.

1. Inspect the Commons `File:` page and actual image for subject fit, date/context, and restrictions. Use Commons for image provenance, not general facts unless metadata directly supports a limited claim.
2. Reuse image records by Commons file-page URL or SHA-1 of local asset bytes. Image records do not store a SHA-1 field.
3. Run `pnpm image:commons -- '<File: title or Commons file-page URL>'` to download and verify a candidate without writing repository files. It reuses `src/studio/commons.ts` for creator, license, MIME, size, and checksum checks. Inspection downloads bytes in memory; it is not an offline metadata query.
4. For an authorized import add `--apply`. Pass multiple quoted titles or URLs in one invocation for a batch. Use `pnpm --silent image:commons` to read JSON. A batch reports one outcome per input and exits nonzero if any failed. Keep the successful IDs and retry only eligible failures. The command reuses a match or writes a verified original and schema-valid image JSON, returning its ID. It does not choose subjects or edit their links. If identity or material metadata differs from the reviewed candidate, stop and reassess.
5. For a relocated attraction, follow the [installation photo procedure](ride-research.md#trace-relocations) to place the image at the park depicted. For a current subject photo, add the returned ID to its top-level `imageIds`. Set `primaryImageId` when appropriate and include it in that list. Preserve the existing primary unless replacement has a clear reason.

Use the live importer's supported licenses and limits rather than duplicating its catalog. Uncertain eligibility leaves the image unapplied while independent factual work continues. Keep licensing on the image record; record the file-page link, subject fit, selection decision, and asset path in the research report. Research-only tasks may inspect but must not use `--apply`.
