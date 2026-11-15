import { describe, expect, it } from "vitest";
import { parseOptions } from "./enrich-published-parks";

describe("bounded park location enrichment", () => {
  it("requires explicit targets before any lookup", () => {
    expect(() => parseOptions([])).toThrow("Select park file stems");
    expect(() => parseOptions(["--apply"])).toThrow("Select park file stems");
    expect(() => parseOptions(["../park"])).toThrow("file stems");
    expect(() => parseOptions(["park", "--unknown"])).toThrow();
  });
  it("previews a deduplicated explicit selection", () => {
    expect(parseOptions(["--", "park-a", "park-b", "park-a"])).toMatchObject({
      apply: false,
      targets: ["park-a", "park-b"],
      all: false,
    });
  });
  it("prevents full sweeps through the default public endpoint", () => {
    expect(() => parseOptions(["--all"])).toThrow("alternative");
    expect(() =>
      parseOptions(["--all", "--nominatim-url=https://nominatim.openstreetmap.org./"]),
    ).toThrow("alternative");
    expect(() =>
      parseOptions(["--all", "--nominatim-url=https://NOMINATIM.openstreetmap.org/"]),
    ).toThrow("alternative");
    expect(
      parseOptions(["--all", "--nominatim-url=http://localhost:8080", "--apply"]),
    ).toMatchObject({
      all: true,
      apply: true,
      endpoint: "http://localhost:8080",
    });
    expect(() =>
      parseOptions(["--all", "park-a", "--nominatim-url=http://localhost:8080"]),
    ).toThrow("Select");
  });
});
