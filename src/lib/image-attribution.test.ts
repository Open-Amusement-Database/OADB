import { describe, expect, it } from "vitest";
import { contributorsSchema, imagesSchema } from "../content/schemas";
import { imageAttribution } from "./image-attribution";

const contributor = { id: "github-123", name: "Photographer", url: "https://example.org" };
const contributors = new Map([[contributor.id, contributor]]);
const baseImage = { id: "photo", path: "/uploads/photo.jpg", licenseId: "cc-by-4-0" };

describe("image attribution", () => {
  it("accepts contributor references without duplicating credit text", () => {
    const image = imagesSchema.parse({ ...baseImage, contributorId: contributor.id });
    expect(imageAttribution(image, contributors)).toEqual({
      name: "Photographer",
      url: "https://example.org",
    });
    expect(image.attribution).toBeUndefined();
  });

  it("uses current profile details, including when legacy credit is present", () => {
    const image = {
      contributorId: contributor.id,
      attribution: "Old name",
      attributionUrl: "https://old.example",
    };
    expect(
      imageAttribution(
        image,
        new Map([
          [contributor.id, { ...contributor, name: "New name", url: "https://new.example" }],
        ]),
      ),
    ).toEqual({
      name: "New name",
      url: "https://new.example",
    });
  });

  it("preserves legacy credits and rejects images with no credit", () => {
    const image = imagesSchema.parse({
      ...baseImage,
      attribution: "Commons photographer",
      attributionUrl: "https://commons.wikimedia.org",
    });
    expect(imageAttribution(image, contributors)).toEqual({
      name: image.attribution,
      url: image.attributionUrl,
    });
    expect(imagesSchema.safeParse(baseImage).success).toBe(false);
    expect(imagesSchema.safeParse({ ...baseImage, attribution: "  " }).success).toBe(false);
    expect(() => imageAttribution({ contributorId: "missing" }, contributors)).toThrow(
      "Unknown contributor",
    );
  });

  it("requires a name and a safe public profile URL", () => {
    expect(contributorsSchema.parse(contributor)).toEqual(contributor);
    expect(contributorsSchema.safeParse({ ...contributor, name: " " }).success).toBe(false);
    expect(
      contributorsSchema.safeParse({ ...contributor, url: "javascript:alert(1)" }).success,
    ).toBe(false);
  });
});
