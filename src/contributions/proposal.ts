import { z } from "zod";
import type { ContributionCatalog } from "./catalog";
import { point, recordKey, samePoint } from "./model";

export const target = z.strictObject({
  collection: z.enum(["parks", "attractions"]),
  subjectId: recordKey.describe("Stable OADB ID from search_oadb"),
});

export const proposal = target.extend({
  evidence: z
    .string()
    .trim()
    .min(1)
    .max(1000)
    .describe("Cite the exact source or describe a dated first-hand observation."),
  change: z
    .string()
    .trim()
    .min(1)
    .max(2000)
    .optional()
    .describe("Other requested edits for an editor to apply, in your own words."),
  correctedName: z.string().trim().min(1).max(240).optional(),
  addManufacturerId: recordKey
    .optional()
    .describe("Published organization ID to add to the attraction's manufacturers."),
  location: point.optional().describe("Park or ride location in decimal degrees."),
  entranceLocation: point.optional().describe("Attraction entrance only."),
  exitLocation: point.optional().describe("Attraction exit only."),
});

export function getSubject(catalog: ContributionCatalog, input: z.infer<typeof target>) {
  const subject = catalog[input.collection].find((s) => !s.draft && s.id === input.subjectId);
  if (!subject) throw new Error("Unknown park or attraction. Check the ID with search_oadb.");
  return subject;
}

export function checkProposal(catalog: ContributionCatalog, input: z.infer<typeof proposal>) {
  const subject = getSubject(catalog, input);
  const ride = "parkId" in subject ? subject : undefined;
  if (!ride && (input.entranceLocation || input.exitLocation || input.addManufacturerId))
    throw new Error("Entrance, exit and manufacturer changes require an attraction.");
  if (input.addManufacturerId) {
    if (!catalog.organizations.some((org) => org.id === input.addManufacturerId))
      throw new Error("Find a published organization ID with search_oadb.");
    if (ride?.manufacturerIds?.includes(input.addManufacturerId))
      throw new Error("This manufacturer is already listed.");
  }
  if (
    !input.change &&
    !input.addManufacturerId &&
    !input.location &&
    !input.entranceLocation &&
    !input.exitLocation &&
    !input.correctedName
  )
    throw new Error("Include at least one change.");
  if (
    input.correctedName === subject.name ||
    (input.location &&
      samePoint(input.location, "parkId" in subject ? subject.location : subject.geo)) ||
    (input.entranceLocation && samePoint(input.entranceLocation, ride?.entranceLocation)) ||
    (input.exitLocation && samePoint(input.exitLocation, ride?.exitLocation))
  )
    throw new Error("Remove edits that match published values.");
  return subject;
}

export function proposalFromHash(hash: string) {
  if (!hash.startsWith("#suggestion=")) return;
  try {
    if (hash.length <= 40000) return proposal.parse(JSON.parse(decodeURIComponent(hash.slice(12))));
  } catch {
    // Treat all external review links as untrusted input.
  }
  throw new Error("Invalid suggestion link. Ask your agent to prepare it again.");
}
