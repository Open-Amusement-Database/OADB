import { z } from "astro/zod";

export const point = z.strictObject({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});
const edit = z.strictObject({ from: point.nullable(), to: point });
export const pinKeys = ["pin", "ridePin", "exitPin"] as const;
export type PinKey = (typeof pinKeys)[number];

export const recordKey = z
  .string()
  .max(250)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const label = z.string().trim().min(1).max(240);
export const maxPhotoBytes = 3 * 1024 * 1024;
export const maxPhotos = 8;

const note = z.string().trim().min(1).max(2000);
const height = z.number().int().positive();
export const structuredEdits = z.strictObject({
  manufacturer: z.strictObject({ id: recordKey, file: recordKey }).optional(),
  name: z.strictObject({ from: label, to: label }).optional(),
  minimumHeight: z.strictObject({ from: height.nullable(), to: height.max(300) }).optional(),
});

export const suggestion = z
  .object({
    draftId: z.uuid(),
    collection: z.enum(["parks", "attractions"]),
    // File stems and immutable entity IDs sometimes differ in imported records.
    file: recordKey,
    subjectId: recordKey,
    ...structuredEdits.shape,
    change: note.optional(),
    originalText: note.optional(),
    pin: edit.optional(),
    ridePin: edit.optional(),
    exitPin: edit.optional(),
    evidence: z.string().trim().max(1000),
    photoCaptions: z.array(z.string().trim().max(500)).max(maxPhotos),
    ownsPhotos: z.boolean(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    const hasEdit =
      value.change ||
      value.name ||
      value.minimumHeight ||
      value.manufacturer ||
      pinKeys.some((key) => value[key]);
    if (!hasEdit && !value.photoCaptions.length)
      fail("Describe a change, correct a name or pin, or add a photo.");
    if (value.name && value.name.from === value.name.to) fail("The name is already the same.");
    if (
      value.minimumHeight &&
      (value.collection === "parks" || value.minimumHeight.from === value.minimumHeight.to)
    )
      fail("Choose a different minimum height for this attraction.");
    if (
      value.originalText &&
      (value.change || !(value.name || value.manufacturer || value.minimumHeight))
    )
      fail("Original text requires a structured suggestion.");
    if (value.collection === "parks" && value.manufacturer)
      fail("Only attractions can have a manufacturer.");
    if (value.collection === "parks" && (value.ridePin || value.exitPin))
      fail("Ride and exit pins require an attraction.");
    for (const key of pinKeys) {
      const pin = value[key];
      if (pin && samePoint(pin.from, pin.to)) fail("The pin is already there.");
    }
    if (hasEdit && !value.evidence) fail("Tell the reviewer how you know.");
    if (value.photoCaptions.length && !value.ownsPhotos)
      fail("Confirm the photo credit and license.");
  });

export type Suggestion = z.infer<typeof suggestion>;
export type Point = z.infer<typeof point>;
export function samePoint(a: Point | null | undefined, b: Point | null | undefined) {
  return a?.lat === b?.lat && a?.lng === b?.lng;
}
export function pinLabel(collection: Suggestion["collection"], key: PinKey) {
  if (key === "ridePin") return "Ride location";
  if (key === "exitPin") return "Exit location";
  return collection === "parks" ? "Park location" : "Entrance location";
}
