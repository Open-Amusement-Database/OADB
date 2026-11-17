import {
  ContentConflictError,
  PartialCommitError,
  normalizeContentPath,
  sha256,
  validateChangeSet,
  type BackendSnapshot,
  type ChangeSet,
  type CommitResult,
  type ContentBackend,
  type ContentFileInfo,
} from "../core/backend";

const ROOT_HANDLE_KEY = "oadb-studio-root";
const DATABASE_NAME = "oadb-studio";
const DATABASE_STORE = "handles";
const DEFAULT_ROOTS = ["src/content", "public/uploads"];

declare global {
  interface Window {
    showDirectoryPicker(options?: {
      mode?: "read" | "readwrite";
    }): Promise<FileSystemDirectoryHandle>;
  }
}

async function readFile(handle: FileSystemFileHandle) {
  return new Uint8Array(await (await handle.getFile()).arrayBuffer());
}

async function getDirectory(
  root: FileSystemDirectoryHandle,
  segments: string[],
  create = false,
): Promise<FileSystemDirectoryHandle> {
  let directory = root;
  for (const segment of segments)
    directory = await directory.getDirectoryHandle(segment, { create });
  return directory;
}

async function getFileHandle(root: FileSystemDirectoryHandle, path: string, create = false) {
  const segments = normalizeContentPath(path).split("/");
  const fileName = segments.pop()!;
  const directory = await getDirectory(root, segments, create);
  return directory.getFileHandle(fileName, { create });
}

async function writeFile(root: FileSystemDirectoryHandle, path: string, data: Uint8Array) {
  const handle = await getFileHandle(root, path, true);
  const writable = await handle.createWritable();
  await writable.write(Uint8Array.from(data));
  await writable.close();
}

async function deleteFile(root: FileSystemDirectoryHandle, path: string) {
  const segments = normalizeContentPath(path).split("/");
  const fileName = segments.pop()!;
  const directory = await getDirectory(root, segments);
  await directory.removeEntry(fileName);
}

async function fileInfo(path: string, handle: FileSystemFileHandle): Promise<ContentFileInfo> {
  const file = await handle.getFile();
  const data = new Uint8Array(await file.arrayBuffer());
  return { path, revision: await sha256(data), size: file.size };
}

async function walk(
  directory: FileSystemDirectoryHandle,
  prefix: string,
  output: ContentFileInfo[],
) {
  for await (const [name, handle] of directory.entries()) {
    const path = prefix ? `${prefix}/${name}` : name;
    if (handle.kind === "directory") {
      await walk(handle as FileSystemDirectoryHandle, path, output);
    } else {
      output.push(await fileInfo(path, handle as FileSystemFileHandle));
    }
  }
}

async function snapshotRevision(files: ContentFileInfo[]) {
  const manifest = files
    .map(({ path, revision }) => `${path}:${revision}`)
    .sort()
    .join("\n");
  return sha256(new TextEncoder().encode(manifest));
}

async function verifyRepositoryRoot(root: FileSystemDirectoryHandle) {
  try {
    await root.getDirectoryHandle(".git");
  } catch {
    try {
      await root.getFileHandle(".git");
    } catch {
      throw new Error("Choose the OADB repository root (the folder containing .git). ");
    }
  }
}

function openHandleDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.addEventListener("upgradeneeded", () =>
      request.result.createObjectStore(DATABASE_STORE),
    );
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });
}

async function cacheRootHandle(handle: FileSystemDirectoryHandle) {
  const database = await openHandleDatabase();
  const transaction = database.transaction(DATABASE_STORE, "readwrite");
  transaction.objectStore(DATABASE_STORE).put(handle, ROOT_HANDLE_KEY);
  await new Promise<void>((resolve, reject) => {
    transaction.addEventListener("complete", () => resolve());
    transaction.addEventListener("error", () => reject(transaction.error));
  });
  database.close();
}

function databaseRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });
}

export async function cachedRepositoryHandle(): Promise<FileSystemDirectoryHandle | undefined> {
  if (typeof indexedDB === "undefined") return undefined;
  const database = await openHandleDatabase();
  try {
    const transaction = database.transaction(DATABASE_STORE, "readonly");
    const handle = await databaseRequest(
      transaction.objectStore(DATABASE_STORE).get(ROOT_HANDLE_KEY),
    );
    return handle && typeof handle === "object" && (handle as FileSystemHandle).kind === "directory"
      ? (handle as FileSystemDirectoryHandle)
      : undefined;
  } finally {
    database.close();
  }
}

export async function forgetCachedRepositoryHandle() {
  if (typeof indexedDB === "undefined") return;
  const database = await openHandleDatabase();
  try {
    const transaction = database.transaction(DATABASE_STORE, "readwrite");
    transaction.objectStore(DATABASE_STORE).delete(ROOT_HANDLE_KEY);
    await new Promise<void>((resolve, reject) => {
      transaction.addEventListener("complete", () => resolve());
      transaction.addEventListener("error", () => reject(transaction.error));
    });
  } finally {
    database.close();
  }
}

type PermissionCapableDirectoryHandle = FileSystemDirectoryHandle & {
  queryPermission(options: { mode: "readwrite" }): Promise<PermissionState>;
  requestPermission(options: { mode: "readwrite" }): Promise<PermissionState>;
};

export async function repositoryHandlePermission(
  handle: FileSystemDirectoryHandle,
): Promise<PermissionState> {
  const permissionHandle = handle as Partial<PermissionCapableDirectoryHandle>;
  if (typeof permissionHandle.queryPermission !== "function") return "prompt";
  return permissionHandle.queryPermission({ mode: "readwrite" });
}

export async function requestRepositoryHandlePermission(
  handle: FileSystemDirectoryHandle,
): Promise<PermissionState> {
  const permissionHandle = handle as Partial<PermissionCapableDirectoryHandle>;
  if (typeof permissionHandle.requestPermission !== "function") return "denied";
  return permissionHandle.requestPermission({ mode: "readwrite" });
}

export class BrowserFileSystemBackend implements ContentBackend {
  readonly name = "browser-filesystem";
  private root?: FileSystemDirectoryHandle;
  private snapshot?: BackendSnapshot;

  constructor(root?: FileSystemDirectoryHandle) {
    this.root = root;
  }

  async connect(): Promise<BackendSnapshot> {
    this.root ??= await window.showDirectoryPicker({ mode: "readwrite" });
    await verifyRepositoryRoot(this.root);
    if (typeof indexedDB !== "undefined") await cacheRootHandle(this.root).catch(() => undefined);
    const files = await this.list();
    this.snapshot = { revision: await snapshotRevision(files), files };
    return this.snapshot;
  }

  async disconnect() {
    this.root = undefined;
    this.snapshot = undefined;
    await forgetCachedRepositoryHandle();
  }

  async list(prefix?: string): Promise<ContentFileInfo[]> {
    if (!this.root) throw new Error("The local repository is not connected.");
    const roots = prefix ? [normalizeContentPath(prefix)] : DEFAULT_ROOTS;
    const files: ContentFileInfo[] = [];
    for (const rootPath of roots) {
      try {
        const directory = await getDirectory(this.root, rootPath.split("/"));
        await walk(directory, rootPath, files);
      } catch (error) {
        if ((error as DOMException).name !== "NotFoundError") throw error;
      }
    }
    return files.sort((a, b) => a.path.localeCompare(b.path));
  }

  async read(path: string) {
    if (!this.root) throw new Error("The local repository is not connected.");
    const data = await readFile(await getFileHandle(this.root, path));
    return { data, revision: await sha256(data) };
  }

  async commit(
    input: ChangeSet,
    options?: { conflictScope: "changed-files" },
  ): Promise<CommitResult> {
    if (!this.root || !this.snapshot) throw new Error("The local repository is not connected.");
    const changeSet = validateChangeSet(input);
    // Location-only edits do not depend on other records. Keep that opt-in local
    // to this backend; ordinary editing still checks the entire repository.
    const changedFilesOnly = options?.conflictScope === "changed-files";
    const currentRevision = changedFilesOnly
      ? this.snapshot.revision
      : await snapshotRevision(await this.list());
    if (currentRevision !== changeSet.baseRevision) throw new ContentConflictError();

    const backups = new Map<string, Uint8Array | null>();
    for (const change of changeSet.changes) {
      try {
        const current = await this.read(change.path);
        if (current.revision !== change.expectedRevision)
          throw new ContentConflictError(`Changed file: ${change.path}`);
        backups.set(change.path, current.data);
      } catch (error) {
        if (
          (error as DOMException).name === "NotFoundError" &&
          change.action === "write" &&
          change.expectedRevision === null
        ) {
          backups.set(change.path, null);
        } else throw error;
      }
    }

    const applied: string[] = [];
    try {
      for (const change of changeSet.changes) {
        if (change.action === "write") await writeFile(this.root, change.path, change.data);
        else await deleteFile(this.root, change.path);
        applied.push(change.path);
      }
    } catch (error) {
      const rollbackErrors: Error[] = [];
      for (const path of applied.reverse()) {
        try {
          const backup = backups.get(path);
          if (backup) await writeFile(this.root, path, backup);
          else await deleteFile(this.root, path);
        } catch (rollbackError) {
          rollbackErrors.push(
            rollbackError instanceof Error ? rollbackError : new Error(String(rollbackError)),
          );
        }
      }
      throw new PartialCommitError(
        error instanceof Error ? error.message : "Local write failed.",
        rollbackErrors,
      );
    }

    let files: ContentFileInfo[];
    if (changedFilesOnly) {
      const updated = new Map(this.snapshot.files.map((file) => [file.path, file]));
      for (const change of changeSet.changes) {
        if (change.action === "delete") updated.delete(change.path);
        else
          updated.set(change.path, {
            path: change.path,
            revision: await sha256(change.data),
            size: change.data.byteLength,
          });
      }
      files = [...updated.values()].sort((a, b) => a.path.localeCompare(b.path));
    } else files = await this.list();
    this.snapshot = { revision: await snapshotRevision(files), files };
    return this.snapshot;
  }
}
