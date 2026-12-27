export const parkViews = [
  { href: "/parks", label: "By country" },
  { href: "/parks/alphabetical", label: "Alphabetically" },
];

export type DirectoryEntry = { name: string; href: string; context: string };

const byName = new Intl.Collator("en", { numeric: true, ignorePunctuation: true });

function initial({ name }: DirectoryEntry) {
  const first = name.normalize("NFD").match(/[\p{L}\p{N}]/u)?.[0].toUpperCase();
  if (first && /^[A-Z]$/.test(first)) return first;
  if (first && /\p{N}/u.test(first)) return "0–9";
  return "Other";
}

export function alphabeticalGroups(entries: DirectoryEntry[]) {
  const groups = Map.groupBy(entries, initial);
  const alphabet = ["0–9", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "Other"];
  return alphabet.flatMap((letter) => {
    const items = groups.get(letter);
    if (!items) return [];
    items.sort((a, b) =>
      byName.compare(a.name, b.name) ||
      byName.compare(a.context, b.context) ||
      a.href.localeCompare(b.href),
    );
    return [{ letter, items }];
  });
}

export const attractionViews = [
  { filter: "", label: "All attractions" },
  { filter: "standalone", label: "Permanent rides outside of amusement parks" },
  { filter: "travelling", label: "Travelling rides" },
].map((view) => ({ ...view, href: view.filter ? `/attractions/${view.filter}` : "/attractions" }));

// The alphabet always jumps to the first occurrence of a letter, even across page boundaries.
export function directoryPages(entries: DirectoryEntry[], base: string, pageSize = 240) {
  const groups = alphabeticalGroups(entries);
  const pageCount = Math.max(1, Math.ceil(entries.length / pageSize));
  const href = (page: number) => page === 1 ? base : `${base}/${page}`;
  const pages = Array.from({ length: pageCount }, (_, index) => ({
    number: index + 1,
    href: href(index + 1),
    groups: [] as typeof groups,
  }));
  let offset = 0;
  const alphabet = groups.map(({ letter, items }) => {
    const first = pages[Math.floor(offset / pageSize)];
    for (let start = 0; start < items.length;) {
      const page = pages[Math.floor(offset / pageSize)];
      const available = pageSize - (offset % pageSize);
      const chunk = items.slice(start, start + available);
      page.groups.push({ letter, items: chunk });
      start += chunk.length;
      offset += chunk.length;
    }
    return { letter, href: `${first.href}#letter-${letter}` };
  });
  return pages.map((page, i) => ({
    ...page, alphabet, total: entries.length, pageCount,
    previous: pages[i - 1]?.href, next: pages[i + 1]?.href,
  }));
}
