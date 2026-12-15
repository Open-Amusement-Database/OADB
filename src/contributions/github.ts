import { createHash } from "node:crypto";
import { Octokit } from "@octokit/rest";
import { createAppAuth } from "@octokit/auth-app";
import { contributorsSchema } from "../content/schemas";

export const repo = { owner: "Open-Amusement-Database", repo: "OADB" };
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
    throw new ContributionError("The OADB GitHub App is unavailable. Try again later.", 503);
  return new Octokit({
    authStrategy: createAppAuth,
    auth: { appId, installationId, privateKey: key.replace(/\\n/g, "\n") },
  });
}

export function hasStatus(error: unknown, status: number) {
  return error instanceof Error && "status" in error && error.status === status;
}

export function profileId(id: string, githubId?: number) {
  return githubId
    ? "github-" + githubId
    : "contributor-" + createHash("sha256").update(id).digest("hex").slice(0, 24);
}

export async function readRecord(api: Octokit, path: string, ref: string) {
  const { data } = await api.rest.repos.getContent({ ...repo, path, ref });
  if (!("content" in data) || data.type !== "file")
    throw new ContributionError("The selected record is unavailable.", 409);
  const record = JSON.parse(Buffer.from(data.content, "base64").toString()) as Record<
    string,
    unknown
  >;
  return { record, sha: data.sha };
}

export async function readProfile(api: Octokit, id: string, ref = "main") {
  if (!/^(github-[1-9]\d*|contributor-[0-9a-f]{24})$/.test(id))
    throw new ContributionError("Invalid contributor profile.", 409);
  const path = "src/content/contributors/" + id + ".json";
  try {
    const data = await readRecord(api, path, ref);
    const record = contributorsSchema.parse(data.record);
    if (record.id !== id) throw new ContributionError("Contributor profile changed.", 409);
    return { path, record, sha: data.sha };
  } catch (error) {
    if (!hasStatus(error, 404)) throw error;
    return { path, record: undefined, sha: undefined };
  }
}
