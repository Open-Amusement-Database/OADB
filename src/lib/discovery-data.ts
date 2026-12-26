import { getPublishedCollection } from "./data";
import { discoveryPool } from "./discovery-pool";

export async function getDiscoveryPools() {
  const [parks, attractions, imageEntries, licenses] = await Promise.all([
    getPublishedCollection("parks"),
    getPublishedCollection("attractions"),
    getPublishedCollection("images"),
    getPublishedCollection("licenses"),
  ]);
  const licenseById = new Map(licenses.map(({ data }) => [data.id, data]));
  const images = new Map(
    imageEntries.flatMap(({ data }) => licenseById.has(data.licenseId) ? [[data.id, data] as const] : []),
  );
  const parkById = new Map(parks.map(({ data }) => [data.id, data]));
  const hosted = attractions.map(({ data }) => data).filter((data): data is typeof data & { parkId: string } => !!data.parkId && parkById.has(data.parkId));

  return {
    pools: [
      { kind: "attractions", ...discoveryPool(hosted, images) },
      { kind: "parks", ...discoveryPool([...parkById.values()], images) },
    ] as const,
    images, licenseById, parkById,
  };
}
