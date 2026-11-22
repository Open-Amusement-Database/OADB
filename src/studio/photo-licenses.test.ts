import { describe, expect, it } from "vitest";
import type { RepositoryEntry } from "./core/repository";
import { photoPermissionChoices } from "./photo-licenses";

function license(id: string, data: Record<string, unknown>): RepositoryEntry {
  return { collection: "licenses", path: `src/content/licenses/${id}.json`, data: { id, ...data } };
}

const catalog = [
  license("cc-by-2-0", {
    shortName: "CC BY 2.0",
    kind: "license",
    version: "2.0",
    requiresAttribution: true,
    requiresShareAlike: false,
  }),
  license("cc-by-4-0", {
    shortName: "CC BY 4.0",
    kind: "license",
    version: "4.0",
    requiresAttribution: true,
    requiresShareAlike: false,
  }),
  license("cc-by-sa-3-0", {
    shortName: "CC BY-SA 3.0",
    kind: "license",
    version: "3.0",
    requiresAttribution: true,
    requiresShareAlike: true,
  }),
  license("cc-by-sa-4-0", {
    shortName: "CC BY-SA 4.0",
    kind: "license",
    version: "4.0",
    requiresAttribution: true,
    requiresShareAlike: true,
  }),
  license("cc0-1-0", {
    shortName: "CC0 1.0",
    kind: "publicDomainDedication",
    version: "1.0",
    requiresAttribution: false,
    requiresShareAlike: false,
  }),
  license("cc-by-nd-2-0", {
    shortName: "CC BY-ND 2.0",
    spdxId: "CC-BY-ND-2.0",
    kind: "license",
    version: "2.0",
    requiresAttribution: true,
    requiresShareAlike: false,
  }),
  license("unsplash", {
    shortName: "Unsplash",
    kind: "license",
    requiresAttribution: false,
    requiresShareAlike: false,
  }),
  license("cc-by-3-0", {
    shortName: "CC BY 3.0",
    kind: "license",
    version: "3.0",
    requiresAttribution: true,
    requiresShareAlike: false,
    draft: true,
  }),
];

describe("photo permission choices", () => {
  const { featured, others } = photoPermissionChoices(catalog);

  it("offers the current license for each way people can use a photo", () => {
    expect(featured.map(({ entry, summary }) => [entry.data.id, summary])).toEqual([
      ["cc-by-4-0", "People can reuse and adapt these photos"],
      [
        "cc-by-sa-4-0",
        "People can reuse and adapt these photos, if they share adaptations the same way",
      ],
      ["cc0-1-0", "People can use these photos with no conditions"],
    ]);
  });

  it("keeps older, narrower, and special licenses for a specific choice", () => {
    expect(others.map((entry) => entry.data.id)).toEqual([
      "cc-by-2-0",
      "cc-by-nd-2-0",
      "cc-by-sa-3-0",
      "unsplash",
    ]);
  });
});
