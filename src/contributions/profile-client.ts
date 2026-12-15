import { authorizeWithNetlify } from "../lib/github-authorization";

export type Profile = { githubId?: number; login?: string; credit: string };

export async function contributorProfile(
  update?: { action: "link"; token: string; password?: string } | { action: "unlink" | "credit" },
): Promise<Profile> {
  const response = await fetch("/api/profile", {
    method: update ? "POST" : "GET",
    cache: "no-store",
    ...(update && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update),
    }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result || typeof result.credit !== "string")
    throw new Error(result?.error || "Couldn’t load your contributor profile. Try again.");
  return result;
}

export async function linkGitHub(password?: string) {
  const token = await authorizeWithNetlify("read:user");
  return contributorProfile({ action: "link", token, password });
}
