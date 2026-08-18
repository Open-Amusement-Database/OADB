import {
  ContentConflictError,
  type BackendSnapshot,
  type ChangeSet,
  type CommitResult,
  type ContentBackend,
  type ContentFileInfo,
  normalizeContentPath,
  sha256,
  validateChangeSet,
} from "../core/backend";

export class MemoryBackend implements ContentBackend {
  readonly name = "Memory";
  private revisionNumber = 1;
  private files = new Map<string, Uint8Array>();

  constructor(initial: Record<string, Uint8Array | string> = {}) {
    for (const [path, data] of Object.entries(initial))
      this.files.set(
        normalizeContentPath(path),
        typeof data === "string" ? new TextEncoder().encode(data) : data,
      );
  }

  private async snapshot(): Promise<BackendSnapshot> {
    const files = await Promise.all(
      [...this.files].map(
        async ([path, data]): Promise<ContentFileInfo> => ({
          path,
          size: data.byteLength,
          revision: await sha256(data),
        }),
      ),
    );
    return { revision: String(this.revisionNumber), files };
  }
  connect() {
    return this.snapshot();
  }
  async list(prefix = "") {
    return (await this.snapshot()).files.filter((file) => file.path.startsWith(prefix));
  }
  async read(path: string) {
    const data = this.files.get(normalizeContentPath(path));
    if (!data) throw new Error(`File not found: ${path}`);
    return { data: data.slice(), revision: await sha256(data) };
  }
  async commit(input: ChangeSet): Promise<CommitResult> {
    const changeSet = validateChangeSet(input);
    if (changeSet.baseRevision !== String(this.revisionNumber)) throw new ContentConflictError();
    const current = await this.snapshot();
    const revisions = new Map(current.files.map((file) => [file.path, file.revision]));
    for (const change of changeSet.changes) {
      const actual = revisions.get(change.path);
      if (
        change.action === "write"
          ? change.expectedRevision !== (actual ?? null)
          : change.expectedRevision !== actual
      )
        throw new ContentConflictError();
    }
    const next = new Map(this.files);
    for (const change of changeSet.changes) {
      if (change.action === "write") next.set(change.path, change.data.slice());
      else next.delete(change.path);
    }
    this.files = next;
    this.revisionNumber += 1;
    return this.snapshot();
  }
}
