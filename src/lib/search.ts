export type SearchEntry = {
  name: string;
  url: string;
  type: string;
  context: string;
  aliases?: string[];
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function buildSearchIndex(entries: SearchEntry[]) {
  // Alphabetical order breaks ties within each rank, even for one-letter queries.
  return entries
    .toSorted((a, b) => a.name.localeCompare(b.name, "en"))
    .map((entry) => {
      const normalizedName = normalize(entry.name);
      const normalizedAliases = entry.aliases?.map(normalize);
      const text = [
        normalizedName,
        ...(normalizedAliases ?? []),
        normalize(entry.context),
        normalize(entry.type),
      ].join(" ");
      return { ...entry, normalizedName, normalizedAliases, text };
    });
}

export type SearchIndex = ReturnType<typeof buildSearchIndex>;

export function searchEntries(
  index: SearchIndex,
  query: string,
  { limit, offset = 0, type }: { limit: number; offset?: number; type?: string },
) {
  const normalized = normalize(query);
  if (!normalized) return { matches: [], total: 0 };
  const terms = [...new Set(normalized.split(" "))];
  const ranks: SearchEntry[][] = [[], [], [], [], []];
  let total = 0;

  for (const entry of index) {
    if (type && entry.type.toLowerCase() !== type) continue;
    if (!terms.every((term) => entry.text.includes(term))) continue;
    total++;
    const name = entry.normalizedName;
    const rank =
      name === normalized
        ? 0
        : entry.normalizedAliases?.includes(normalized)
          ? 1
          : name.startsWith(normalized)
            ? 2
            : terms.every((term) => name.includes(term))
              ? 3
              : 4;
    // Keep counting for the UI, but never collect more than the requested page needs.
    if (ranks[rank].length < offset + limit) ranks[rank].push(entry);
  }
  return { matches: ranks.flat().slice(offset, offset + limit), total };
}
