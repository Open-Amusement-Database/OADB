import {
  ContentConflictError,
  type BackendSnapshot,
  type ChangeSet,
  type CommitResult,
  type ContentBackend,
  type ContentFileInfo,
  normalizeContentPath,
  validateChangeSet,
} from "../core/backend";

const REST = "https://api.github.com";
const GRAPHQL = "https://api.github.com/graphql";
const AUTH = "https://api.netlify.com/auth";
const TOKEN_KEY = "oadb-studio.github-token";

export function githubRecognitionHeaders(): Record<string, string> {
  const token = sessionStorage.getItem(TOKEN_KEY);
  return token ? { authorization: `Bearer ${token}` } : {};
}

interface GitHubTreeItem {
  path: string;
  type: string;
  sha: string;
  size?: number;
}

export async function authorizeWithNetlify(): Promise<string> {
  const params = new URLSearchParams({
    provider: "github",
    site_id: location.hostname === "localhost" ? "cms.netlify.com" : location.hostname,
    scope: "repo,user",
  });
  const authUrl = `${AUTH}?${params}`;
  const popup = window.open(authUrl, "oadb-github-auth", "popup,width=600,height=800");
  if (!popup) throw new Error("Allow popups to connect GitHub.");
  return new Promise((resolve, reject) => {
    const timer = window.setInterval(() => {
      if (popup.closed) finish(new DOMException("Authentication cancelled.", "AbortError"));
    }, 750);
    const finish = (error?: Error, token?: string) => {
      window.clearInterval(timer);
      window.removeEventListener("message", receive);
      popup.close();
      if (error) reject(error);
      else resolve(token!);
    };
    const receive = (event: MessageEvent) => {
      if (event.origin !== new URL(AUTH).origin || typeof event.data !== "string") return;
      if (event.data === "authorizing:github") {
        popup.postMessage(event.data, event.origin);
        return;
      }
      const match = event.data.match(/^authorization:github:(success|error):(.+)$/);
      if (!match) return;
      try {
        const result = JSON.parse(match[2]) as { token?: string; error?: string };
        if (match[1] === "success" && result.token) finish(undefined, result.token);
        else finish(new Error(result.error ?? "GitHub authentication failed."));
      } catch {
        finish(new Error("GitHub authentication returned malformed data."));
      }
    };
    window.addEventListener("message", receive);
  });
}

function encodeBase64(data: Uint8Array) {
  let binary = "";
  for (let offset = 0; offset < data.length; offset += 0x8000)
    binary += String.fromCharCode(...data.subarray(offset, offset + 0x8000));
  return btoa(binary);
}

export class GitHubBackend implements ContentBackend {
  readonly name = "GitHub";
  private token = "";
  private head = "";
  private files = new Map<string, ContentFileInfo>();
  private blobs = new Map<string, Uint8Array>();
  private contentBlobsLoading?: Promise<void>;

  constructor(
    private readonly owner = "frederikcreemers",
    private readonly repository = "oadb",
    private readonly branch = "main",
  ) {}

  private async request(url: string, init: RequestInit = {}) {
    const response = await fetch(url, {
      ...init,
      headers: {
        accept: "application/vnd.github+json",
        authorization: `Bearer ${this.token}`,
        "x-github-api-version": "2022-11-28",
        ...init.headers,
      },
    });
    if (!response.ok)
      throw new Error(`GitHub request failed (${response.status}): ${await response.text()}`);
    return response.json();
  }

  private async graphql(query: string, variables: Record<string, unknown>) {
    const response = await fetch(GRAPHQL, {
      method: "POST",
      headers: { authorization: `Bearer ${this.token}`, "content-type": "application/json" },
      body: JSON.stringify({ query, variables }),
    });
    const result = (await response.json()) as {
      data?: any;
      errors?: Array<{ message: string; type?: string }>;
    };
    if (result.errors?.length) {
      const message = result.errors.map((error) => error.message).join("; ");
      if (/expectedHeadOid|head.*(changed|oid)|not the expected/i.test(message))
        throw new ContentConflictError(message);
      throw new Error(message);
    }
    if (!response.ok || !result.data)
      throw new Error(`GitHub GraphQL request failed (${response.status})`);
    return result.data;
  }

  async connect(): Promise<BackendSnapshot> {
    this.token = sessionStorage.getItem(TOKEN_KEY) ?? (await authorizeWithNetlify());
    sessionStorage.setItem(TOKEN_KEY, this.token);
    const reference = (await this.request(
      `${REST}/repos/${this.owner}/${this.repository}/git/ref/heads/${encodeURIComponent(this.branch)}`,
    )) as { object: { sha: string } };
    this.head = reference.object.sha;
    const result = (await this.request(
      `${REST}/repos/${this.owner}/${this.repository}/git/trees/${this.head}?recursive=1`,
    )) as { truncated?: boolean; tree: GitHubTreeItem[] };
    if (result.truncated)
      throw new Error("The GitHub repository tree is too large to load recursively.");
    this.files = new Map(
      result.tree
        .filter((item) => item.type === "blob")
        .map((item) => [item.path, { path: item.path, revision: item.sha, size: item.size ?? 0 }]),
    );
    this.blobs.clear();
    return { revision: this.head, files: [...this.files.values()] };
  }

  async list(prefix = "") {
    const normalized = prefix ? normalizeContentPath(prefix) : "";
    return [...this.files.values()].filter(
      (file) => !normalized || file.path.startsWith(normalized),
    );
  }

  async currentUser(): Promise<{ id: number; login: string; html_url: string }> {
    return this.request(`${REST}/user`);
  }

  private async loadContentBlobs() {
    const pending = [...this.files.values()].filter(
      (file) =>
        file.path.startsWith("src/content/") &&
        file.path.endsWith(".json") &&
        !this.blobs.has(file.path),
    );
    for (let start = 0; start < pending.length; start += 100) {
      const chunk = pending.slice(start, start + 100);
      const selections = chunk
        .map(
          (file, index) =>
            `b${index}: object(oid: ${JSON.stringify(file.revision)}) { ... on Blob { text } }`,
        )
        .join("\n");
      const data = await this.graphql(
        `query($owner:String!,$repo:String!){repository(owner:$owner,name:$repo){${selections}}}`,
        { owner: this.owner, repo: this.repository },
      );
      chunk.forEach((file, index) => {
        const text = data.repository[`b${index}`]?.text;
        if (typeof text === "string") this.blobs.set(file.path, new TextEncoder().encode(text));
      });
    }
  }

  async read(path: string) {
    path = normalizeContentPath(path);
    const file = this.files.get(path);
    if (!file) throw new Error(`File not found: ${path}`);
    if (!this.blobs.has(path) && path.startsWith("src/content/")) {
      this.contentBlobsLoading ??= this.loadContentBlobs().finally(() => {
        this.contentBlobsLoading = undefined;
      });
      await this.contentBlobsLoading;
    }
    if (!this.blobs.has(path)) {
      const blob = (await this.request(
        `${REST}/repos/${this.owner}/${this.repository}/git/blobs/${file.revision}`,
      )) as { content: string };
      this.blobs.set(
        path,
        Uint8Array.from(atob(blob.content.replace(/\s/g, "")), (character) =>
          character.charCodeAt(0),
        ),
      );
    }
    return { data: this.blobs.get(path)!, revision: file.revision };
  }

  async commit(input: ChangeSet): Promise<CommitResult> {
    const changeSet = validateChangeSet(input);
    if (changeSet.baseRevision !== this.head) throw new ContentConflictError();
    for (const change of changeSet.changes) {
      const actual = this.files.get(change.path)?.revision;
      if (
        change.action === "write"
          ? change.expectedRevision !== (actual ?? null)
          : change.expectedRevision !== actual
      )
        throw new ContentConflictError(`${change.path} changed since it was loaded.`);
    }
    const query = `mutation($input:CreateCommitOnBranchInput!){createCommitOnBranch(input:$input){commit{oid committedDate}}}`;
    await this.graphql(query, {
      input: {
        branch: {
          repositoryNameWithOwner: `${this.owner}/${this.repository}`,
          branchName: this.branch,
        },
        expectedHeadOid: this.head,
        message: { headline: changeSet.message },
        fileChanges: {
          additions: changeSet.changes
            .filter((change) => change.action === "write")
            .map((change) => ({ path: change.path, contents: encodeBase64(change.data) })),
          deletions: changeSet.changes
            .filter((change) => change.action === "delete")
            .map((change) => ({ path: change.path })),
        },
      },
    });
    return this.connect();
  }

  async disconnect() {
    sessionStorage.removeItem(TOKEN_KEY);
    this.token = "";
  }
}
