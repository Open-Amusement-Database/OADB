import type { CollectionEntry } from "astro:content";

type Park = Pick<CollectionEntry<"parks">["data"], "waterparks" | "destinationId">;
type Destination = Pick<CollectionEntry<"destinations">["data"], "id" | "draft" | "waterparks">;

export function waterparksForPark(park: Park, destination?: Destination) {
  const shared =
    destination && !destination.draft && destination.id === park.destinationId
      ? (destination.waterparks ?? [])
      : [];
  return [...(park.waterparks ?? []), ...shared].filter((waterpark) => !waterpark.draft);
}

export function hasWaterpark(park: Park, destination?: Destination) {
  return waterparksForPark(park, destination).some(
    (waterpark) =>
      waterpark.status !== "defunct" && waterpark.status !== "planned" && waterpark.status !== "cancelled",
  );
}
