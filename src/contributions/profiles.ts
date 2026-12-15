import { createHash } from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { User } from "@netlify/identity";
import { publicCredit } from "./credit";

export function identityKey(id: string) {
  return createHash("sha256").update(id).digest("hex");
}

export function profileStore() {
  return getStore({ name: "contributor-profiles", consistency: "strong" });
}

type Link = { githubId: number; login?: string };

export async function profileFor(user: User) {
  const store = profileStore();
  const link: Link | null = await store.get("links/" + identityKey(user.id), { type: "json" });
  const sharedName = link?.githubId
    ? await store.get("names/" + link.githubId, { type: "text" })
    : null;
  return { githubId: link?.githubId, login: link?.login, credit: sharedName || publicCredit(user) };
}

export async function connect(userId: string, link: Link, initial = false) {
  const store = profileStore();
  const key = identityKey(userId);
  // The index only helps discover candidates. The identity's own link grants access.
  await store.set("members/" + link.githubId + "/" + key, "1");
  await store.setJSON("links/" + key, link, initial ? { onlyIfNew: true } : {});
}

export async function disconnect(userId: string, githubId: number) {
  const store = profileStore();
  const key = identityKey(userId);
  // A replay of the signup event must not reattach an intentionally unlinked account.
  await store.setJSON("links/" + key, { githubId: null });
  await store.delete("members/" + githubId + "/" + key);
}

export async function members(githubId: number) {
  const store = profileStore();
  const prefix = "members/" + githubId + "/";
  const { blobs } = await store.list({ prefix });
  const keys = await Promise.all(
    blobs.map(async ({ key }) => {
      const hash = key.slice(prefix.length);
      const link: Link | null = await store.get("links/" + hash, { type: "json" });
      return link?.githubId === githubId ? hash : undefined;
    }),
  );
  return keys.filter((key) => key !== undefined);
}
