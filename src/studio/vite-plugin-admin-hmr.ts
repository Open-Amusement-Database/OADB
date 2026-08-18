import type { Plugin, ViteDevServer, WebSocketClient } from "vite";

export const STUDIO_HMR_CLIENT_EVENT = "oadb:studio-hmr-client";

type FullReload = {
  type: "full-reload";
  path: "*";
};

function isFullReload(payload: unknown): payload is FullReload {
  return (
    typeof payload === "object" &&
    payload !== null &&
    (payload as Partial<FullReload>).type === "full-reload" &&
    (payload as Partial<FullReload>).path === "*"
  );
}

function isAstroContentStore(path: unknown) {
  return (
    typeof path === "string" &&
    path.replaceAll("\\", "/").endsWith("/.astro/data-store.json")
  );
}

export function installStudioHmrIsolation(server: ViteDevServer) {
  const studioClients = new WeakSet<WebSocketClient>();
  let contentStoreChanging = false;

  const markContentStoreChange = (path: string) => {
    if (!isAstroContentStore(path)) return;
    contentStoreChanging = true;
    queueMicrotask(() => {
      contentStoreChanging = false;
    });
  };

  server.watcher.prependListener("add", markContentStoreChange);
  server.watcher.prependListener("change", markContentStoreChange);

  server.ws.on(STUDIO_HMR_CLIENT_EVENT, (_data, client) => {
    studioClients.add(client);
  });

  const broadcast = server.ws.send;
  server.ws.send = ((...args: unknown[]) => {
    const payload = args[0];
    if (contentStoreChanging && isFullReload(payload)) {
      for (const client of server.ws.clients) {
        if (!studioClients.has(client)) client.send(payload);
      }
      return;
    }

    return Reflect.apply(broadcast, server.ws, args);
  }) as typeof server.ws.send;
}

export function preserveStudioOnContentReload(): Plugin {
  return {
    name: "oadb:preserve-studio-on-content-reload",
    configureServer: installStudioHmrIsolation,
  };
}
