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

export function searchEntries(entries: SearchEntry[], query: string) {
  const normalized = normalize(query);
  if (!normalized) return [];
  const terms = normalized.split(/\s+/);

  return entries
    .flatMap((entry) => {
      const name = normalize(entry.name);
      const aliases = (entry.aliases ?? []).map(normalize);
      const text = [name, ...aliases, normalize(entry.context), normalize(entry.type)].join(" ");
      if (!terms.every((term) => text.includes(term))) return [];
      const score =
        name === normalized
          ? 0
          : aliases.includes(normalized)
            ? 1
            : name.startsWith(normalized)
              ? 2
              : terms.every((term) => name.includes(term))
                ? 3
                : 4;
      return [{ entry, score }];
    })
    .sort((a, b) => a.score - b.score || a.entry.name.localeCompare(b.entry.name, "en"))
    .map(({ entry }) => entry);
}
