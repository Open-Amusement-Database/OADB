import { createHash } from "node:crypto";
import { choice, TypeSafeClient } from "@typesafe-ai/sdk";
import type { Octokit } from "@octokit/rest";
import { z } from "zod";
import { contributorsSchema, type Contributor } from "../content/schemas";
import { ContributionError, githubApp, hasStatus, readProfile, repo } from "./github";
import { profileStore } from "./profiles";

const limit = 5;
export const nameChange = z.strictObject({
  action: z.literal("credit"),
  name: z
    .string()
    .trim()
    .min(1)
    .max(240)
    .regex(/^[^\p{Cc}\p{Zl}\p{Zp}]+$/u),
  reviewSlot: z.number().int().min(1).max(limit).optional(),
});

const question = choice(
  "Determine whether this username is intentionally offensive, hateful, sexually explicit or discriminatory. Consider deliberate misspellings, leetspeak, Unicode substitutions and multiple languages. Allow innocent names containing coincidental offensive substrings.",
  {
    Allow: "Clearly acceptable.",
    Reject: "Clearly offensive.",
    Review: "Ambiguous or potentially offensive.",
  },
);

// Five independently claimed slots keep concurrent requests within the daily budget.
// Reuse each slot on the next UTC day. Never store the proposed name in Blobs.
async function moderate(id: string, name: string, digest: string, reviewSlot?: number) {
  const store = profileStore();
  const day = new Date().toISOString().slice(0, 10);
  const prefix = "name-checks/" + id + "/";
  if (reviewSlot) {
    const saved = await store.get(prefix + reviewSlot, { type: "json" });
    if (saved?.day !== day || saved.review !== digest)
      throw new ContributionError("This review option has expired. Check the name again.", 409);
    return "manual";
  }
  if (!process.env.TYPESAFE_API_KEY || !process.env.TYPESAFE_BASE_URL)
    throw new ContributionError("Name checks are unavailable. Try again later.", 503);
  for (let slot = 1; slot <= limit; slot++) {
    const key = prefix + slot;
    const previous = await store.getWithMetadata(key, { type: "json" });
    if (previous && previous.data.day >= day) continue;
    const claim = await store.setJSON(
      key,
      { day },
      previous ? { onlyIfMatch: previous.etag } : { onlyIfNew: true },
    );
    if (!claim.modified || !claim.etag) continue;

    const client = new TypeSafeClient({ retry: { maxRetries: 0 }, timeout: 10000 });
    const answer = await client
      .systemOne({
        model: "jev-latest",
        state: { username: name },
        questions: { moderation: question },
      })
      .catch(() => null);
    const decision = answer?.answers?.moderation?.choice;
    if (decision === "Allow") return "publish";
    if (decision === "Reject")
      throw new ContributionError("This display name isn’t allowed. Choose a different name.", 422);
    if (decision === "Review") {
      const result = await store.setJSON(key, { day, review: digest }, { onlyIfMatch: claim.etag });
      if (result.modified) return slot;
    }
    throw new ContributionError("We couldn’t check that name. Try again later.", 503);
  }
  throw new ContributionError(
    "You’ve used all five name checks for today. Try again after midnight UTC.",
    429,
  );
}

const serialize = (record: Contributor) => JSON.stringify(record, null, 2) + "\n";

async function requestReview(api: Octokit, branch: string, next: Contributor, sha?: string) {
  const { pulls, git, repos } = api.rest;
  const { id } = next;
  const find = async () => {
    const [existing] = (
      await pulls.list({
        ...repo,
        head: repo.owner + ":" + branch,
        base: "main",
        state: "all",
      })
    ).data;
    if (existing?.state === "closed")
      throw new ContributionError(
        "That review is closed. Reload your profile or choose another name.",
        409,
      );
    return existing;
  };
  const previous = await find();
  if (previous) return previous.html_url;

  // Prepare the entire change before making the branch visible. Retrying after a
  // lost response reuses the same branch and pull request.
  const base = (await repos.getCommit({ ...repo, ref: "main" })).data;
  const snapshot = await readProfile(api, id, base.sha);
  if (snapshot.sha !== sha)
    throw new ContributionError("Your profile changed. Reload and try again.", 409);
  const tree = await git.createTree({
    ...repo,
    base_tree: base.commit.tree.sha,
    tree: [{ type: "blob", mode: "100644", path: snapshot.path, content: serialize(next) }],
  });
  const commit = await git.createCommit({
    ...repo,
    parents: [base.sha],
    tree: tree.data.sha,
    message: "Propose a contributor display name for review",
  });
  try {
    await git.createRef({ ...repo, ref: "refs/heads/" + branch, sha: commit.data.sha });
  } catch (error) {
    if (!hasStatus(error, 422)) throw error;
    const existing = await readProfile(api, id, branch);
    if (existing.record?.name !== next.name) throw error;
  }
  try {
    return (
      await pulls.create({
        ...repo,
        base: "main",
        head: branch,
        title: "Review display name for " + id,
        body: "The contributor requested manual review after an automated name check. Please check the proposed name in the diff and merge only if it is appropriate.",
      })
    ).data.html_url;
  } catch (error) {
    if (hasStatus(error, 422)) {
      const concurrent = await find();
      if (concurrent) return concurrent.html_url;
    }
    throw error;
  }
}

export async function changeName(id: string, input: z.infer<typeof nameChange>) {
  const api = githubApp();
  const { path, record, sha } = await readProfile(api, id);
  const credit = record?.name ?? "";
  const { name, reviewSlot } = input;
  if (name === credit) return { credit };
  const next = contributorsSchema.parse({
    ...(record ?? { id, url: "https://oadb.fyi/contributors/" + id }),
    name,
  });
  const digest = createHash("sha256")
    .update(JSON.stringify([id, sha, name]))
    .digest("hex");
  const decision = await moderate(id, name, digest, reviewSlot);
  if (typeof decision === "number") return { credit, reviewSlot: decision };
  if (decision === "manual") {
    const url = await requestReview(api, "name-reviews/" + digest.slice(0, 32), next, sha);
    return { credit, reviewUrl: url };
  }
  await api.rest.repos.createOrUpdateFileContents({
    ...repo,
    branch: "main",
    path,
    sha,
    content: Buffer.from(serialize(next)).toString("base64"),
    message: record ? "Update contributor display name" : "Create contributor profile",
  });
  return { credit: name };
}
