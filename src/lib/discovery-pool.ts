export const discoveryBatchSize = 32;

export function discoveryPool<T extends { primaryImageId?: string }>(
  entries: T[],
  images: ReadonlyMap<string, unknown>,
) {
  const illustrated: T[] = [];
  const others: T[] = [];
  for (const entry of entries) {
    if (entry.primaryImageId && images.has(entry.primaryImageId)) illustrated.push(entry);
    else others.push(entry);
  }
  return { entries: illustrated.concat(others), illustrated: illustrated.length };
}

export function randomDiscovery(total: number, illustrated: number, random = Math.random) {
  if (!total) return;
  // Occasionally draw from everyone so records awaiting a photo can still appear.
  const count = illustrated && random() < 0.8 ? illustrated : total;
  // Draw by index so a short final batch has the same odds per card.
  const index = Math.floor(random() * count);
  return { batch: Math.floor(index / discoveryBatchSize), offset: index % discoveryBatchSize };
}
