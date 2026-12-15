import { createHash } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { pinKeys, pinLabel, type Suggestion } from "./model";
import type { ContributionCatalog } from "./catalog";

export function historyStore() {
  return getStore({ name: "contribution-history", consistency: "strong" });
}

export type ReviewStatus = "pending" | "merged" | "closed";
export type Receipt = {
  number: number;
  batchKey?: string;
  url: string;
  parkId: string;
  parkName: string;
  subject: string;
  written: boolean;
  photos: number;
  locations: string[];
  submittedAt: string;
};

function prefix(userId: string) {
  return "users/" + createHash("sha256").update(userId).digest("hex") + "/";
}

export function receiptKey(userId: string, parkId: string, key: string) {
  return prefix(userId) + parkId + "/" + key;
}

export function describeEntry(catalog: ContributionCatalog, input: Suggestion) {
  const subject = catalog[input.collection].find((item) => item.id === input.subjectId);
  if (!subject || subject.draft) return;
  const park = "parkId" in subject ? catalog.parks.find((p) => p.id === subject.parkId) : subject;
  if (!park || park.draft) return;
  return {
    parkId: park.id,
    parkName: park.name,
    subject: subject.name,
    written: !!(input.change || input.name || input.manufacturer || input.minimumHeight),
    photos: input.photoCaptions.length,
    locations: pinKeys.filter((key) => input[key]).map((key) => pinLabel(input.collection, key)),
  };
}

// Both dates come from the server. Use the contributor's calendar day, including DST.
export function isToday(submittedAt: string, timeZone: string) {
  try {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone });
    return day.format(new Date(submittedAt)) === day.format(new Date());
  } catch {
    return false;
  }
}

export async function listHistory(userId: string, parkId?: string) {
  const store = historyStore();
  const { blobs } = await store.list({ prefix: prefix(userId) + (parkId ? parkId + "/" : "") });
  const receipts = await Promise.all(
    blobs.map(({ key }) => store.get(key, { type: "json" }) as Promise<Receipt | null>),
  );
  const groups = new Map<number, Receipt[]>();
  for (const receipt of receipts) {
    if (!receipt) continue;
    const entries = groups.get(receipt.number) ?? [];
    entries.push(receipt);
    groups.set(receipt.number, entries);
  }
  const history = await Promise.all(
    Array.from(groups, async ([number, entries]) => {
      entries.sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
      const review = (await store.get("reviews/" + number, { type: "json" })) as {
        status: ReviewStatus;
      } | null;
      return { entries, status: review?.status ?? "pending" };
    }),
  );
  return history.sort((a, b) =>
    b.entries.at(-1)!.submittedAt.localeCompare(a.entries.at(-1)!.submittedAt),
  );
}

export type ContributionHistory = Awaited<ReturnType<typeof listHistory>>;
