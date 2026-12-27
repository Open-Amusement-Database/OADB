import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { mkdirSync, renameSync, rmSync } from "node:fs";
import { randomUUID } from "node:crypto";
import type { Attraction, HistoryEvent, Park, TrajectoryMetric } from "../content/schemas";
import { getParkAttractionPaths, getPublishedCollection, byId } from "./data";
import { getCountryName } from "./countries";
import { getOperationYears, getParkSubdivision } from "./entity-display";
import { attractionListType, preferredMetric, rideMaterials } from "./attractions";
import { hasWaterpark } from "./waterparks";
import { buildApiImages, primaryApiImage } from "./api-images";
import {
  buildQuery,
  defaults,
  fields,
  flags,
  initialFilter,
  numeric,
  pageSize,
  type Table,
} from "./query";

const metricColumns = {
  lengthM: "length_m",
  trackGaugeMm: "track_gauge_mm",
  heightM: "height_m",
  dropM: "drop_m",
  maxSpeedKmh: "speed_kmh",
  steepestDropDeg: "steepest_drop_deg",
  inversionsCount: "inversions",
  maxGForce: "max_g_force",
} satisfies Record<TrajectoryMetric, string>;

function createTable<T extends Table>(db: DatabaseSync, table: T) {
  const keys = [
    ...Object.keys(fields[table]),
    "id",
    ...(table === "attractions" ? ["park_id"] : []),
    "url",
  ];
  const columns = keys.map(
    (key) =>
      key +
      (numeric.includes(key)
        ? " NUMERIC"
        : flags.includes(key)
          ? " INTEGER"
          : " TEXT COLLATE NOCASE"),
  );
  db.exec("CREATE TABLE " + table + " (" + columns.join(", ") + ")");
  const insert = db.prepare(
    "INSERT INTO " + table + " VALUES (" + keys.map(() => "?").join(",") + ")",
  );
  type Column =
    | keyof (typeof fields)[T]
    | "id"
    | "url"
    | (T extends "attractions" ? "park_id" : never);
  return (row: Record<Column, SQLInputValue | undefined>) =>
    insert.run(...keys.map((key) => row[key as Column] ?? null));
}

function years(history: HistoryEvent[]) {
  const { openingYear, closureYear } = getOperationYears(history);
  return { opened: openingYear, closed: closureYear };
}

// Called by the static query page. The function only receives this public projection.
export async function buildQueryDatabase() {
  const [paths, attractions, organizations, rideModels, destinations, images, licenses, contributors] =
    await Promise.all([
      getParkAttractionPaths(),
      getPublishedCollection("attractions"),
      getPublishedCollection("organizations"),
      getPublishedCollection("rideModels"),
      getPublishedCollection("destinations"),
      getPublishedCollection("images"),
      getPublishedCollection("licenses"),
      getPublishedCollection("contributors"),
    ]);
  const apiImages = buildApiImages(
    images,
    licenses,
    new Map(contributors.map(({ data }) => [data.id, data])),
  );
  const names = new Map(organizations.map(({ data }) => [data.id, data.name]));
  const models = byId(rideModels);
  const resorts = byId(destinations);
  const photos = byId(images);
  const hasPhoto = (entry: { imageIds?: string[] }) =>
    Number(!!entry.imageIds?.some((id) => photos.has(id)));
  const countries = new Set<string>();
  let installations = 0;
  mkdirSync("generated", { recursive: true });
  const temp = "generated/" + randomUUID() + ".sqlite";
  try {
    const db = new DatabaseSync(temp);
    let summary;
    try {
      db.exec("BEGIN");
      const parkRow = createTable(db, "parks");
      const attractionRow = createTable(db, "attractions");
      db.exec(`CREATE TABLE metric_candidates (
        attraction_id TEXT, park_id TEXT, metric TEXT, value NUMERIC, preference INTEGER,
        PRIMARY KEY (attraction_id, park_id, metric, preference)
      )`);
      // Featured image per record, with licensing, for the public API.
      db.exec(
        "CREATE TABLE primary_images (kind TEXT, entity_id TEXT, image TEXT, PRIMARY KEY (kind, entity_id))",
      );
      const imageRow = db.prepare("INSERT OR IGNORE INTO primary_images VALUES (?, ?, ?)");
      const addImage = (
        kind: string,
        entry: { id: string; primaryImageId?: string; imageIds?: string[] },
      ) => {
        const image = primaryApiImage(entry, apiImages);
        if (image) imageRow.run(kind, entry.id, JSON.stringify(image));
      };
      const candidateRow = db.prepare("INSERT INTO metric_candidates VALUES (?, ?, ?, ?, ?)");
      function place(address: Park["address"], geo?: Attraction["location"], region = address.region) {
        const country = getCountryName(address.countryCode);
        countries.add(country);
        return {
          country_code: address.countryCode, country, region, city: address.locality,
          latitude: geo?.lat, longitude: geo?.lng,
        };
      }
      function addAttraction(
        ride: Attraction, location: ReturnType<typeof place>, url: string,
        park?: Park, convertedFromId?: string,
      ) {
        const model =
          typeof ride.rideModel === "object"
            ? models.get(ride.rideModel.rideModelId)?.data
            : undefined;
        const manufacturers = new Set(ride.manufacturerIds);
        if (model) manufacturers.add(model.manufacturerId);
        for (const credit of ride.companiesInvolved ?? []) {
          if (credit.role === "manufacturer") manufacturers.add(credit.orgId);
        }
        for (const [key, candidates] of Object.entries(ride.trajectory?.metricCandidates ?? {})) {
          candidates.forEach(({ value }, i) =>
            candidateRow.run(
              ride.id,
              park?.id ?? null,
              metricColumns[key as TrajectoryMetric],
              value,
              i + 1,
            ),
          );
        }
        addImage("attraction", ride);
        attractionRow({
          ...location,
          id: ride.id,
          park_id: park?.id,
          park: park?.name,
          name: ride.name,
          url,
          type: attractionListType(ride),
          status: ride.status,
          ...years(ride.history),
          seasonal: Number(!!ride.seasonal),
          has_photo: hasPhoto(ride),
          environment: ride.environment,
          manufacturer:
            [...manufacturers]
              .map((id) => names.get(id))
              .filter(Boolean)
              .join(", ") || null,
          model: model?.name,
          ride_model_id: model?.id,
          converted_from_id: convertedFromId,
          track_material: rideMaterials(model, models, ride.trajectory).trackMaterial,
          speed_kmh: preferredMetric(ride.trajectory, "maxSpeedKmh"),
          height_m: preferredMetric(ride.trajectory, "heightM"),
          drop_m: preferredMetric(ride.trajectory, "dropM"),
          length_m: preferredMetric(ride.trajectory, "lengthM"),
          inversions: preferredMetric(ride.trajectory, "inversionsCount"),
          min_height_cm: ride.heightRestrictionCm?.min,
          riders_per_hour: ride.capacity?.ridersPerHour,
        });
        installations++;
      }
      for (const {
        props: {
          park: { data: park },
          parkAttractions,
        },
      } of paths) {
        const url = "/parks/" + park.slug;
        const location = place(park.address, park.geo, getParkSubdivision(park));
        addImage("park", park);
        parkRow({
          ...location,
          id: park.id,
          name: park.name,
          url,
          status: park.status,
          ...years(park.history),
          seasonal: Number(!!park.seasonal),
          has_photo: hasPhoto(park),
          has_water_park: Number(hasWaterpark(park, resorts.get(park.destinationId ?? "")?.data)),
          area_ha: park.areaHectares,
          attraction_count: parkAttractions.length,
          ride_count: parkAttractions.filter(({ data }) => attractionListType(data) === "ride")
            .length,
        });
        for (const { data: ride } of parkAttractions) {
          const original = ride.convertedFromAttractionId;
          addAttraction(ride, location, url + "/" + ride.slug, park,
            original && parkAttractions.some(({ data }) => data.id === original) ? original : undefined);
        }
      }
      for (const { data: ride } of attractions) {
        if (!ride.standaloneAddress) continue;
        addAttraction(ride, place(ride.standaloneAddress, ride.location), "/rides/" + ride.id);
      }
      db.exec(
        "CREATE UNIQUE INDEX park_id ON parks(id); CREATE INDEX by_park ON attractions(park_id); CREATE INDEX park_url ON parks(url); CREATE INDEX attraction_url ON attractions(url); COMMIT",
      );
      const sql = buildQuery("parks", [initialFilter], defaults.parks.sort, true);
      const statement = db.prepare(sql + " LIMIT " + (pageSize + 1));
      const rows = statement.all();
      const columns = statement.columns().map((c) => c.name);
      summary = {
        parks: paths.length,
        attractions: installations,
        countries: [...countries].sort(),
        preview: {
          columns,
          rows: rows.slice(0, pageSize).map((row) => columns.map((c) => row[c])),
          more: rows.length > pageSize,
        },
      };
    } finally {
      db.close();
    }
    renameSync(temp, "generated/query.sqlite");
    return summary;
  } finally {
    rmSync(temp, { force: true });
  }
}
