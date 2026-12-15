import type { User } from "@netlify/identity";
import { identityKey, members, profileFor } from "./profiles";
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

export function receiptKey(userId: string, parkId: string, key: string) {
  return "users/" + identityKey(userId) + "/" + parkId + "/" + key;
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

type GitHubPull = {
  number: number;
  title: string;
  url: string;
  submittedAt: string;
  status: ReviewStatus;
};
type AppContribution = { entries: Receipt[]; status: ReviewStatus };
export type ContributionHistory = (GitHubPull | AppContribution)[];

export async function listHistory(user: User, parkId?: string) {
  const store = historyStore();
  const owner = identityKey(user.id);
  // Only the original login can append to a PR. Other linked logins have read-only history.
  const githubId = parkId ? undefined : (await profileFor(user)).githubId;
  const keys = new Set([owner, ...(githubId ? await members(githubId) : [])]);
  const pages = await Promise.all(
    [...keys].map(async (hash) => {
      const { blobs } = await store.list({
        prefix: "users/" + hash + "/" + (parkId ? parkId + "/" : ""),
      });
      return Promise.all(
        blobs.map(async ({ key }) => {
          const row: Receipt | null = await store.get(key, { type: "json" });
          return row && hash !== owner ? { ...row, batchKey: undefined } : row;
        }),
      );
    }),
  );
  const receipts = pages.flat();
  const groups = new Map<number, Receipt[]>();
  for (const receipt of receipts) {
    if (!receipt) continue;
    const entries = groups.get(receipt.number) ?? [];
    entries.push(receipt);
    groups.set(receipt.number, entries);
  }
  const history: ContributionHistory = await Promise.all(
    Array.from(groups, async ([number, entries]) => {
      entries.sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
      const review = (await store.get("reviews/" + number, { type: "json" })) as {
        status: ReviewStatus;
      } | null;
      return { entries, status: review?.status ?? "pending" };
    }),
  );
  if (githubId) {
    const { blobs } = await store.list({ prefix: "github/" + githubId + "/" });
    const pulls = await Promise.all(
      blobs.map(({ key }) => store.get(key, { type: "json" }) as Promise<GitHubPull | null>),
    );
    for (const pull of pulls) if (pull && !groups.has(pull.number)) history.push(pull);
  }
  const time = (item: ContributionHistory[number]) =>
    "entries" in item ? item.entries.at(-1)!.submittedAt : item.submittedAt;
  return history.sort((a, b) => Date.parse(time(b)) - Date.parse(time(a)));
}
