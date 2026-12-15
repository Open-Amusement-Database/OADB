import type { Context } from "@netlify/functions";
import { afterEach, expect, it, vi } from "vitest";
import warmAnniversary, { config } from "../../netlify/functions/warm-anniversary.mts";
import { anniversaryPath } from "./anniversary-path";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("keeps local dates separate across the date line", () => {
  const now = new Date("2024-02-28T10:00:00Z");
  expect(anniversaryPath(now, 14 * 60)).toBe("/anniversary/2024-02-29");
  expect(anniversaryPath(now, 60)).toBe("/anniversary/2024-02-28");
  expect(anniversaryPath(now, -11 * 60)).toBe("/anniversary/2024-02-27");
});

it("warms the new year's public URL when the first local midnight arrives", async () => {
  vi.useFakeTimers().setSystemTime(new Date("2026-12-31T10:00:00Z"));
  const site = { url: "https://example.org" };
  const fetcher = vi.fn().mockResolvedValue(new Response("<section></section>"));
  vi.stubGlobal("fetch", fetcher);

  expect(config.schedule).toBe("0 10 * * *");
  await warmAnniversary(new Request(site.url), { site } as Context);
  expect(fetcher).toHaveBeenCalledWith(new URL("https://example.org/anniversary/2027-01-01"));
});
