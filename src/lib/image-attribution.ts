import type { Contributor, Image } from "../content/schemas";

/** A contributor reference takes precedence over legacy, per-image credit text. */
export function imageAttribution(
  image: Pick<Image, "contributorId" | "attribution" | "attributionUrl">,
  contributors: ReadonlyMap<string, Pick<Contributor, "name" | "url">>,
) {
  if (image.contributorId) {
    const contributor = contributors.get(image.contributorId);
    if (!contributor) throw new Error(`Unknown contributor '${image.contributorId}'`);
    return { name: contributor.name, url: contributor.url };
  }
  return { name: image.attribution ?? "", url: image.attributionUrl };
}
