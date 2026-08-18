export type FileRevision = string;

export interface ContentFileInfo {
  path: string;
  revision: FileRevision;
  size: number;
}

export interface BackendSnapshot {
  revision: string;
  files: ContentFileInfo[];
}

export interface WriteChange {
  action: "write";
  path: string;
  data: Uint8Array;
  expectedRevision: FileRevision | null;
}

export interface DeleteChange {
  action: "delete";
  path: string;
  expectedRevision: FileRevision;
}

export type FileChange = WriteChange | DeleteChange;

export interface ChangeSet {
  message: string;
  baseRevision: string;
  changes: FileChange[];
}

export interface CommitResult {
  revision: string;
  files: ContentFileInfo[];
}

export interface ContentBackend {
  readonly name: string;
  connect(): Promise<BackendSnapshot>;
  list(prefix?: string): Promise<ContentFileInfo[]>;
  read(path: string): Promise<{ data: Uint8Array; revision: FileRevision }>;
  commit(changeSet: ChangeSet): Promise<CommitResult>;
  disconnect?(): Promise<void>;
}

export class ChangeSetValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChangeSetValidationError";
  }
}

export class ContentConflictError extends Error {
  constructor(message = "Repository contents changed since they were loaded.") {
    super(message);
    this.name = "ContentConflictError";
  }
}

export class PartialCommitError extends Error {
  constructor(
    message: string,
    readonly rollbackErrors: Error[],
  ) {
    super(message);
    this.name = "PartialCommitError";
  }
}

export function normalizeContentPath(input: string): string {
  const path = input.replaceAll("\\", "/").replace(/^\.\//, "");
  if (
    !path ||
    path.startsWith("/") ||
    path.endsWith("/") ||
    path.includes("\0") ||
    path.split("/").some((segment) => !segment || segment === "." || segment === "..")
  ) {
    throw new ChangeSetValidationError(`Unsafe content path: ${input}`);
  }
  return path;
}

export function validateChangeSet(changeSet: ChangeSet): ChangeSet {
  if (!changeSet.message.trim())
    throw new ChangeSetValidationError("A commit message is required.");
  if (!changeSet.baseRevision) throw new ChangeSetValidationError("A base revision is required.");
  if (!changeSet.changes.length)
    throw new ChangeSetValidationError("At least one file change is required.");

  const paths = new Set<string>();
  const changes = changeSet.changes.map((change) => {
    const path = normalizeContentPath(change.path);
    if (paths.has(path)) throw new ChangeSetValidationError(`Duplicate file change: ${path}`);
    paths.add(path);
    if (change.action === "write" && !(change.data instanceof Uint8Array)) {
      throw new ChangeSetValidationError(`Write data must be bytes: ${path}`);
    }
    if (change.action === "delete" && !change.expectedRevision) {
      throw new ChangeSetValidationError(`Delete requires an expected revision: ${path}`);
    }
    return { ...change, path };
  });

  return { ...changeSet, message: changeSet.message.trim(), changes };
}

export async function sha256(data: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", Uint8Array.from(data).buffer);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
