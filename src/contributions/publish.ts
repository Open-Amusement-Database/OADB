import { createHash } from "node:crypto";
import { Octokit } from "@octokit/rest";
import { createAppAuth } from "@octokit/auth-app";
import jpeg from "jpeg-js";
import {
  attractionsSchema,
  parksSchema,
  imagesSchema,
  contributorsSchema,
} from "../content/schemas";
import { pinKeys, pinLabel, samePoint, type Suggestion, type Point } from "./model";

const repo = { owner: "Open-Amusement-Database", repo: "OADB" };
export class ContributionError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export function githubApp() {
  const {
    OADB_GITHUB_APP_ID: appId,
    OADB_GITHUB_INSTALLATION_ID: installationId,
    OADB_GITHUB_PRIVATE_KEY: key,
  } = process.env;
  if (!appId || !installationId || !key)
    throw new ContributionError(
      "Submissions are awaiting GitHub App configuration. Your draft is still on this device.",
      503,
    );
  return new Octokit({
    authStrategy: createAppAuth,
    auth: { appId, installationId, privateKey: key.replace(/\\n/g, "\n") },
  });
}

function hasStatus(error: unknown, status: number) {
  return error instanceof Error && "status" in error && error.status === status;
}

// Treat submitted prose as plain text, including in GitHub's Markdown renderer.
function quote(value: string) {
  return value
    .replace(/[\r\n]+/g, " ")
    .replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)
    .replace(/([\\`*_~[\]|#!])/g, "\\$1")
    .replace(/@/g, "@\u200b");
}
function json(value: unknown) {
  return JSON.stringify(value, null, 2) + "\n";
}

function prepareJpeg(bytes: Buffer) {
  try {
    const { width, height, data } = jpeg.decode(bytes, {
      maxResolutionInMP: 6,
      maxMemoryUsageInMB: 160,
    });
    if (Math.max(width, height) > 2400) throw new Error();
    // Re-encode decoded pixels only. Direct API callers cannot attach EXIF or arbitrary files.
    return jpeg.encode({ width, height, data }, 88).data;
  } catch {
    throw new ContributionError("One photo could not be read as a prepared JPEG.");
  }
}

function profileId(id: string) {
  return "contributor-" + createHash("sha256").update(id).digest("hex").slice(0, 24);
}

export function submissionKey(userId: string, input: Suggestion, photos: Buffer[]) {
  const digest = createHash("sha256").update(profileId(userId)).update(JSON.stringify(input));
  for (const bytes of photos) digest.update(createHash("sha256").update(bytes).digest());
  return digest.digest("hex").slice(0, 32);
}

export async function publishSuggestion(
  api: Octokit,
  contributor: { id: string; credit: string; githubId?: number },
  input: Suggestion,
  photos: Buffer[],
  batch?: { key: string; number: number; parkId: string; parkName: string },
) {
  const { git, repos, pulls } = api.rest;
  const contributorId = contributor.githubId
    ? "github-" + contributor.githubId
    : profileId(contributor.id);
  const key = submissionKey(contributor.id, input, photos);
  const branch = "contributions/" + key;
  const pins = pinKeys.filter((key) => input[key]);
  const noteOnly =
    input.change &&
    !input.name &&
    !input.minimumHeight &&
    !input.manufacturer &&
    !pins.length &&
    !photos.length;
  async function existingPR() {
    const response = await pulls.list({
      ...repo,
      head: repo.owner + ":" + branch,
      base: "main",
      state: "all",
    });
    return response.data[0];
  }
  const previous = await existingPR();
  if (previous) return previous;

  async function readRecord(path: string, ref: string) {
    const { data } = await repos.getContent({ ...repo, path, ref });
    if (!("content" in data) || data.type !== "file")
      throw new ContributionError("The selected record is unavailable.", 409);
    return JSON.parse(Buffer.from(data.content, "base64").toString()) as Record<string, unknown>;
  }
  const marker = `<!-- oadb-entry:${key} -->`;
  async function buildCommit(ref: string, targetBranch: string) {
    const base = (await repos.getCommit({ ...repo, ref })).data;
    const appending = targetBranch !== branch;
    // A previous attempt can have pushed its commit before the PR description was updated.
    if (appending && base.commit.message?.includes(marker))
      return { sha: base.sha, message: base.commit.message };
    const path = "src/content/" + input.collection + "/" + input.file + ".json";
    const subject = await readRecord(path, base.sha).catch((error) => {
      if (hasStatus(error, 404))
        throw new ContributionError("This record has moved. Open its current OADB page.", 409);
      throw error;
    });
    if (subject.id !== input.subjectId || subject.draft === true)
      throw new ContributionError("This record is no longer available for contributions.", 409);
    if (appending && (input.collection === "parks" ? subject.id : subject.parkId) !== batch?.parkId)
      throw new ContributionError("This record belongs to a different park.", 409);
    const originalName = String(subject.name);
    const lines: string[] = [];
    if (input.name) {
      if (subject.name !== input.name.from)
        throw new ContributionError(
          "The name changed since you started. Check the current record.",
          409,
        );
      subject.name = input.name.to;
      lines.push("Name: " + quote(originalName) + " → " + quote(input.name.to));
    }
    if (input.minimumHeight) {
      const current = subject.heightRestrictionCm as
        | { min?: number; max?: number; minUnaccompanied?: number }
        | undefined;
      const { from, to } = input.minimumHeight;
      if ((current?.min ?? null) !== from)
        throw new ContributionError(
          "The minimum height has changed. Check the current record.",
          409,
        );
      if (
        (current?.max && to > current.max) ||
        (current?.minUnaccompanied && to > current.minUnaccompanied)
      )
        throw new ContributionError("The minimum conflicts with another height restriction.", 409);
      subject.heightRestrictionCm = { ...current, min: to };
      lines.push(
        "Minimum height: " + (from === null ? "unrecorded" : from + " cm") + " → " + to + " cm",
      );
    }
    if (input.manufacturer) {
      const { id, file } = input.manufacturer;
      const org = await readRecord("src/content/organizations/" + file + ".json", base.sha).catch(
        (error) => {
          if (hasStatus(error, 404)) throw new ContributionError("Manufacturer unavailable.", 409);
          throw error;
        },
      );
      if (org.id !== id || org.draft === true)
        throw new ContributionError("Manufacturer unavailable.", 409);
      const existing = (subject.manufacturerIds ?? []) as string[];
      if (existing.includes(id))
        throw new ContributionError("This manufacturer is already listed.", 409);
      subject.manufacturerIds = [...existing, id];
      lines.push("Add manufacturer: " + quote(String(org.name)) + " (" + id + ")");
    }
    for (const key of pins) {
      const pin = input[key]!;
      const field = {
        pin: input.collection === "parks" ? "geo" : "entranceLocation",
        ridePin: "location",
        exitPin: "exitLocation",
      }[key];
      if (!samePoint(subject[field] as Point | undefined, pin.from))
        throw new ContributionError(
          "The published pin has changed. Check the current record.",
          409,
        );
      subject[field] = pin.to;
      const coords = (p: Point) => p.lat + ", " + p.lng;
      lines.push(
        pinLabel(input.collection, key) +
          ": " +
          (pin.from ? coords(pin.from) : "unrecorded") +
          " → " +
          coords(pin.to),
      );
    }
    type TreeEntry = { path: string; mode: "100644"; type: "blob"; content?: string; sha?: string };
    const tree: TreeEntry[] = [];
    const addJSON = (path: string, value: unknown) =>
      tree.push({ path, type: "blob", mode: "100644", content: json(value) });
    const profilePath = "src/content/contributors/" + contributorId + ".json";
    const publicName = contributor.credit;
    try {
      const existing = contributorsSchema.parse(await readRecord(profilePath, base.sha));
      if (existing.id !== contributorId)
        throw new ContributionError("Contributor profile changed.", 409);
      if (existing.name !== publicName) addJSON(profilePath, { ...existing, name: publicName });
    } catch (error) {
      if (!hasStatus(error, 404)) throw error;
      addJSON(
        profilePath,
        contributorsSchema.parse({
          id: contributorId,
          name: publicName,
          url: "https://oadb.fyi/contributors/" + contributorId,
        }),
      );
    }
    const ids = (subject.imageIds ?? []) as string[];
    if (ids.length + photos.length > 50)
      throw new ContributionError("This record cannot hold that many additional photos.");
    for (const [index, bytes] of photos.entries()) {
      const id = "photo-" + key + "-" + (index + 1);
      const upload = "public/uploads/" + id + ".jpg";
      const { data } = await git.createBlob({
        ...repo,
        encoding: "base64",
        content: prepareJpeg(bytes).toString("base64"),
      });
      tree.push({ path: upload, mode: "100644", type: "blob", sha: data.sha });
      const description = input.photoCaptions[index];
      addJSON(
        "src/content/images/" + id + ".json",
        imagesSchema.parse({
          id,
          path: "/uploads/" + id + ".jpg",
          contributorId,
          licenseId: "cc-by-4-0",
          ...(description && { description }),
        }),
      );
      ids.push(id);
      lines.push(
        "Photo " +
          (index + 1) +
          (description ? " — " + quote(description) : "") +
          " ([preview](https://github.com/" +
          repo.owner +
          "/" +
          repo.repo +
          "/blob/" +
          targetBranch +
          "/" +
          upload +
          "))",
      );
    }
    if (photos.length) subject.imageIds = ids;
    // A standalone suggestion needs a diff even when the contributor already has a profile.
    const notePath = `.contributions/${key}.json`;
    if (noteOnly) {
      addJSON(notePath, { path, change: input.change, evidence: input.evidence });
    } else {
      const schema = input.collection === "parks" ? parksSchema : attractionsSchema;
      if (!schema.safeParse(subject).success)
        throw new ContributionError(
          "This edit conflicts with the record’s existing data. Please check the suggested changes.",
          409,
        );
      addJSON(path, subject); // Preserve the repository's original optional fields and ordering.
    }
    const changes = [
      ...(input.change ? ["review suggested change"] : []),
      ...(input.name ? ["correct name"] : []),
      ...(input.minimumHeight ? ["update minimum height"] : []),
      ...(input.manufacturer ? ["add manufacturer"] : []),
      ...pins.map((key) => "update " + pinLabel(input.collection, key).toLowerCase()),
      ...(photos.length ? [`add ${photos.length} photo${photos.length === 1 ? "" : "s"}`] : []),
    ];
    const title = originalName.replace(/[\r\n]/g, " ").slice(0, 160) + " · " + changes.join(", ");
    const body = [
      "Submitted by **" +
        quote(publicName) +
        "** · [OADB contributor profile](https://oadb.fyi/contributors/" +
        contributorId +
        ").",
      ...(input.originalText ? ["**Original suggestion**\n\n> " + quote(input.originalText)] : []),
      ...(input.change
        ? [
            "**Suggested change**\n\n> " + quote(input.change),
            `Check and apply any remaining edits to \`${path}\` before merging.` +
              (noteOnly ? ` Remove the temporary note at \`${notePath}\`.` : ""),
          ]
        : []),
      ...lines.map((line) => "- " + line),
      ...(input.evidence ? ["**Contributor’s evidence**\n\n> " + quote(input.evidence)] : []),
      ...(photos.length
        ? ["The contributor confirms ownership and releases the photos under CC BY 4.0."]
        : []),
    ].join("\n\n");
    const built = await git.createTree({ ...repo, base_tree: base.commit.tree.sha, tree });
    return (
      await git.createCommit({
        ...repo,
        tree: built.data.sha,
        parents: [base.sha],
        message: title + "\n\n" + body + (appending ? "\n\n" + marker : ""),
      })
    ).data;
  }

  async function tryAppend() {
    if (!batch) return;
    const params = { ...repo, pull_number: batch.number };
    const target = "contributions/" + batch.key;
    async function readPull() {
      const { data: pull } = await pulls.get(params);
      if (
        pull.head.ref !== target ||
        pull.head.repo?.full_name !== repo.owner + "/" + repo.repo ||
        pull.base.ref !== "main"
      )
        throw new ContributionError("The pull request branch has changed. Submit separately.", 409);
      return pull;
    }
    const original = await readPull();
    if (original.body?.includes(marker)) return original;
    if (original.state !== "open" || original.merged) return;
    const commit = await buildCommit(original.head.sha, target);
    // Preparing photos can take a while. Preserve any intervening edits to the description
    // and check that the reviewer hasn't already merged or closed the PR.
    const pull = await readPull();
    if (pull.body?.includes(marker)) return pull;
    if (pull.state !== "open" || pull.merged) return;
    if (pull.head.sha !== original.head.sha && pull.head.sha !== commit.sha)
      throw new ContributionError("The pull request changed. Try submitting again.", 409);
    const [heading, , ...details] = commit.message.split("\n\n");
    const title = batch.parkName.replace(/[\r\n]/g, " ").slice(0, 160) + " · Photos and locations";
    const first = pull.body?.includes("<!-- oadb-entry:")
      ? ""
      : "### " + quote(pull.title) + "\n\n";
    const body =
      first +
      (pull.body ?? "") +
      "\n\n---\n\n### " +
      quote(heading) +
      "\n\n" +
      details.join("\n\n");
    if (body.length > 65000)
      throw new ContributionError(
        "This pull request is full. Uncheck the grouping option to submit separately.",
        409,
      );
    if (commit.sha !== pull.head.sha) {
      try {
        await git.updateRef({ ...repo, ref: "heads/" + target, sha: commit.sha, force: false });
      } catch (error) {
        if (hasStatus(error, 422) || hasStatus(error, 409))
          throw new ContributionError("The pull request changed. Try submitting again.", 409);
        throw error;
      }
    }
    await pulls.update({ ...params, title, body });
    return pull;
  }
  const appended = await tryAppend();
  if (appended) return appended;

  // A retry after a branch was created can finish opening its PR from the saved commit.
  let commit: { message: string; sha: string };
  try {
    const ref = await git.getRef({ ...repo, ref: "heads/" + branch });
    commit = (await git.getCommit({ ...repo, commit_sha: ref.data.object.sha })).data;
  } catch (error) {
    if (!hasStatus(error, 404)) throw error;
    commit = await buildCommit("main", branch);
    try {
      await git.createRef({ ...repo, ref: "refs/heads/" + branch, sha: commit.sha });
    } catch (error) {
      if (!hasStatus(error, 422)) throw error;
      const ref = await git.getRef({ ...repo, ref: "heads/" + branch });
      commit = (await git.getCommit({ ...repo, commit_sha: ref.data.object.sha })).data;
    }
  }
  const [title, ...body] = commit.message.split("\n\n");
  try {
    return (
      await pulls.create({
        ...repo,
        base: "main",
        head: branch,
        title,
        body: body.join("\n\n"),
        draft: Boolean(input.change),
      })
    ).data;
  } catch (error) {
    if (hasStatus(error, 422)) {
      const concurrent = await existingPR();
      if (concurrent) return concurrent;
    }
    throw error;
  }
}
