import type { ImageEntry, LicenseEntry } from "./data";
import { imagePathToPublicUrl } from "./data";
import { imageAttribution } from "./image-attribution";

export const apiOrigin = "https://oadb.fyi";

/** An image with everything needed to display and credit it. */
export type ApiImage = {
  id: string;
  /** Where OADB serves the image file. */
  url: string;
  description?: string;
  attribution: { name: string; url?: string };
  /** The page the image came from, when recorded. */
  sourceUrl?: string;
  license: {
    id: string;
    name: string;
    shortName: string;
    url: string;
    requiresAttribution: boolean;
    requiresShareAlike: boolean;
  };
};

type Contributors = ReadonlyMap<string, { name: string; url: string }>;

export function buildApiImages(
  images: ImageEntry[],
  licenses: LicenseEntry[],
  contributors: Contributors,
) {
  const licenseById = new Map(licenses.map(({ data }) => [data.id, data]));
  const result = new Map<string, ApiImage>();
  for (const { data } of images) {
    const license = licenseById.get(data.licenseId);
    if (!license) continue;
    const { name, url } = imageAttribution(data, contributors);
    result.set(data.id, {
      id: data.id,
      url: apiOrigin + imagePathToPublicUrl(data.path),
      ...(data.description ? { description: data.description } : {}),
      attribution: { name, ...(url ? { url } : {}) },
      ...(data.attributionUrl ? { sourceUrl: data.attributionUrl } : {}),
      license: {
        id: license.id,
        name: license.name,
        shortName: license.shortName,
        url: license.canonicalUrl,
        requiresAttribution: license.requiresAttribution,
        requiresShareAlike: license.requiresShareAlike,
      },
    });
  }
  return result;
}

/** The featured image, falling back to the first listed image that is published. */
export function primaryApiImage(
  entity: { primaryImageId?: string; imageIds?: string[] },
  images: ReadonlyMap<string, ApiImage>,
) {
  return [entity.primaryImageId, ...(entity.imageIds ?? [])]
    .map((id) => (id ? images.get(id) : undefined))
    .find(Boolean);
}
