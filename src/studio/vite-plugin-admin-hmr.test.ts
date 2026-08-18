import { EventEmitter } from "node:events";
import { describe, expect, it, vi } from "vitest";
import type { ViteDevServer, WebSocketClient } from "vite";
import {
  installStudioHmrIsolation,
  STUDIO_HMR_CLIENT_EVENT,
} from "./vite-plugin-admin-hmr";

function client() {
  return { send: vi.fn() } as unknown as WebSocketClient;
}

function serverWithClients(clients: WebSocketClient[]) {
  const listeners = new Map<string, (data: unknown, client: WebSocketClient) => void>();
  const broadcast = vi.fn();
  const server = {
    watcher: new EventEmitter(),
    ws: {
      clients: new Set(clients),
      on: vi.fn((event: string, listener: (data: unknown, client: WebSocketClient) => void) => {
        listeners.set(event, listener);
      }),
      send: broadcast,
    },
  } as unknown as ViteDevServer;

  return { server, listeners, broadcast };
}

describe("Studio HMR isolation", () => {
  it("withholds Astro content-store reloads from Studio only", () => {
    const studio = client();
    const site = client();
    const { server, listeners, broadcast } = serverWithClients([studio, site]);
    installStudioHmrIsolation(server);
    listeners.get(STUDIO_HMR_CLIENT_EVENT)?.(undefined, studio);

    server.watcher.emit("change", "/repo/.astro/data-store.json");
    const payload = { type: "full-reload" as const, path: "*" };
    server.ws.send(payload);

    expect(studio.send).not.toHaveBeenCalled();
    expect(site.send).toHaveBeenCalledWith(payload);
    expect(broadcast).not.toHaveBeenCalled();
  });

  it("continues broadcasting dependency-optimizer reloads", () => {
    const studio = client();
    const { server, listeners, broadcast } = serverWithClients([studio]);
    installStudioHmrIsolation(server);
    listeners.get(STUDIO_HMR_CLIENT_EVENT)?.(undefined, studio);

    const payload = { type: "full-reload" as const, path: "*" };
    server.ws.send(payload);

    expect(broadcast).toHaveBeenCalledWith(payload);
  });
});
