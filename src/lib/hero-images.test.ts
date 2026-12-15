import { describe, expect, it } from "vitest";
import { imagesSchema } from "../content/schemas";
import { selectDailyHeroImages, type HeroImage } from "./hero-images";

const images: HeroImage[] = Array.from({ length: 20 }, (_, i) => ({
  id: `photo-${i}`,
  src: `/uploads/photo-${i}.jpg`,
  subject: { name: `Park ${i}`, href: `/parks/park-${i}` },
  attribution: "Photographer",
  licenseName: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
}));

describe("daily hero selection", () => {
  it("returns five distinct photos, stable across visitors and collection order", () => {
    const before = [...images];
    const chosen = selectDailyHeroImages(images, "2026-11-17");
    expect(chosen).toHaveLength(5);
    expect(new Set(chosen.map((image) => image.id)).size).toBe(5);
    expect(selectDailyHeroImages([...images].reverse(), "2026-11-17")).toEqual(chosen);
    expect(images).toEqual(before);
  });

  it("repicks the set on a new day without requiring a rebuild", () => {
    const ids = (day: string) =>
      selectDailyHeroImages(images, day)
        .map(({ id }) => id)
        .sort();
    expect(ids("2026-11-18")).not.toEqual(ids("2026-11-17"));
    expect(ids("2027-01-01")).not.toEqual(ids("2026-12-31"));
  });

  it("handles empty and small approved collections without repeating photos", () => {
    expect(selectDailyHeroImages([], "2026-11-17")).toEqual([]);
    expect(selectDailyHeroImages(images.slice(0, 1), "2026-11-17")).toEqual([images[0]]);
    expect(selectDailyHeroImages(images.slice(0, 3), "2026-11-17")).toHaveLength(3);
  });
});

describe("hero suitability", () => {
  const image = {
    id: "photo",
    path: "/uploads/photo.jpg",
    attribution: "Photographer",
    licenseId: "cc-by-4-0",
  };

  it("keeps existing upload/import callers valid and requires explicit approval", () => {
    expect(imagesSchema.parse(image).suitableHeroImage).toBeUndefined();
    for (const suitableHeroImage of [true, false]) {
      expect(imagesSchema.parse({ ...image, suitableHeroImage }).suitableHeroImage).toBe(
        suitableHeroImage,
      );
    }
    expect(imagesSchema.safeParse({ ...image, suitableHeroImage: "true" }).success).toBe(false);
  });
});
