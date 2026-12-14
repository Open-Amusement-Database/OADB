import { z } from "astro/zod";

const point = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });
const label = z.string().trim().min(1).max(240);
export const maxPhotoBytes = 3 * 1024 * 1024;
export const maxPhotos = 8;

export const suggestion = z
  .object({
    draftId: z.string().uuid(),
    collection: z.enum(["parks", "attractions"]),
    // File stems and immutable entity IDs sometimes differ in imported records.
    file: z
      .string()
      .max(250)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    subjectId: z
      .string()
      .max(250)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    credit: label,
    change: z.string().trim().min(1).max(2000).optional(),
    name: z.object({ from: label, to: label }).optional(),
    pin: z.object({ from: point.nullable(), to: point }).optional(),
    evidence: z.string().trim().max(1000),
    photoCaptions: z.array(z.string().trim().max(500)).max(maxPhotos),
    ownsPhotos: z.boolean(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    const hasEdit = value.change || value.name || value.pin;
    if (!hasEdit && !value.photoCaptions.length) fail("Describe a change, correct a name or pin, or add a photo.");
    if (value.name && value.name.from === value.name.to) fail("The name is already the same.");
    if (value.pin && samePoint(value.pin.from, value.pin.to)) fail("The pin is already there.");
    if (hasEdit && !value.evidence) fail("Tell the reviewer how you know.");
    if (value.photoCaptions.length && !value.ownsPhotos)
      fail("Confirm the photo credit and license.");
  });

export type Suggestion = z.infer<typeof suggestion>;
export type Point = z.infer<typeof point>;
export function samePoint(a: Point | null | undefined, b: Point | null | undefined) {
  return a?.lat === b?.lat && a?.lng === b?.lng;
}
export function pinLabel(collection: Suggestion["collection"]) {
  return collection === "parks" ? "Park location" : "Entrance location";
}
