import { expect, it, vi } from "vitest";
import { parkBoundary } from "./lookup";

it("checks a pin against the requested closed way and preserves the mapped candidates", async () => {
  const geometry = [
    [0, 40],
    [0, 42],
    [2, 42],
    [2, 40],
    [0, 40],
  ].map(([lat, lon]) => ({ lat, lon }));
  const ride = { type: "node", id: 21, tags: { attraction: "train" } };
  const fetcher = vi.fn(async () =>
    Response.json({
      elements: [{ type: "way", id: 12, geometry }, ride],
    }),
  );
  expect(await parkBoundary("12", { lat: 1, lng: 41 }, fetcher)).toMatchObject({
    inside: true,
    attractions: [ride],
  });
  expect((await parkBoundary("12", { lat: 1, lng: 45 }, fetcher)).inside).toBe(false);
  geometry.pop();
  await expect(parkBoundary("12", undefined, fetcher)).rejects.toThrow("closed park way");
  await expect(parkBoundary("12;", undefined, fetcher)).rejects.toThrow("numeric");
});
