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
    items.sort((a, b) => byName.compare(a.name, b.name) || byName.compare(a.context, b.context) || a.href.localeCompare(b.href));
    return [{ letter, items }];
  });
}
