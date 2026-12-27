import { ridePage } from "./attraction-installations";
import { attractionListType } from "./attractions";
import { type PhotoDisplay, byId, getPublishedCollection, photoDisplay } from "./data";

export const manufacturerRidePreviewLimit = 6;

type ManufacturerRide = {
  name: string;
  href: string;
  subtitle: string;
  photo?: PhotoDisplay;
};

export async function getRidesByManufacturer() {
  const [attractions, models, parks, images] = await Promise.all([
    getPublishedCollection("attractions"),
    getPublishedCollection("rideModels"),
    getPublishedCollection("parks"),
    getPublishedCollection("images"),
  ]);
  const modelById = byId(models);
  const parkById = byId(parks);
  const imageById = byId(images);
  const ridesByManufacturer = new Map<string, ManufacturerRide[]>();

  for (const { data } of attractions) {
    if (attractionListType(data) !== "ride") continue;
    const park = parkById.get(data.parkId ?? "");
    const page = ridePage(data);
    if (!park && !page) continue;

    const manufacturers = new Set(data.manufacturerIds);
    if (typeof data.rideModel === "object") {
      const model = modelById.get(data.rideModel.rideModelId);
      if (model) manufacturers.add(model.data.manufacturerId);
    }
    for (const credit of data.companiesInvolved ?? []) {
      if (credit.role === "manufacturer") manufacturers.add(credit.orgId);
    }

    const imageId = data.primaryImageId ?? data.imageIds?.[0];
    const image = imageId && imageById.get(imageId);
    const ride = {
      name: page?.name ?? data.name,
      href: page?.href ?? `/parks/${park!.data.slug}/${data.slug}`,
      subtitle: page?.kind === "Travelling ride" ? page.kind : park?.data.name ?? page!.kind,
      photo: image ? photoDisplay(image.data) : undefined,
    };
    for (const id of manufacturers) {
      const rides = ridesByManufacturer.get(id);
      if (rides) rides.push(ride);
      else ridesByManufacturer.set(id, [ride]);
    }
  }
  for (const rides of ridesByManufacturer.values()) {
    rides.sort((a, b) => a.name.localeCompare(b.name, "en") || a.subtitle.localeCompare(b.subtitle, "en"));
  }
  return ridesByManufacturer;
}
