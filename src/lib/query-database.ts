import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { mkdirSync, renameSync, rmSync } from "node:fs";
import { randomUUID } from "node:crypto";
import type { HistoryEvent } from "../content/schemas";
import { getParkAttractionPaths, getPublishedCollection, byId } from "./data";
import { getCountryName } from "./countries";
import { getOperationYears, getParkSubdivision } from "./entity-display";
import { attractionListType, rideMaterials } from "./attractions";
import { hasWaterpark } from "./waterparks";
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
  const [paths, organizations, rideModels, destinations, images] = await Promise.all([
    getParkAttractionPaths(),
    getPublishedCollection("organizations"),
    getPublishedCollection("rideModels"),
    getPublishedCollection("destinations"),
    getPublishedCollection("images"),
  ]);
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
      for (const {
        props: {
          park: { data: park },
          parkAttractions,
        },
      } of paths) {
        const url = "/parks/" + park.slug;
        const location = {
          country_code: park.address.countryCode,
          country: getCountryName(park.address.countryCode),
          region: getParkSubdivision(park),
          city: park.address.locality,
        };
        countries.add(location.country);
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
          latitude: park.geo?.lat,
          longitude: park.geo?.lng,
          area_ha: park.areaHectares,
          attraction_count: parkAttractions.length,
          ride_count: parkAttractions.filter(({ data }) => attractionListType(data) === "ride")
            .length,
        });
        for (const { data: ride } of parkAttractions) {
          const model =
            typeof ride.rideModel === "object"
              ? models.get(ride.rideModel.rideModelId)?.data
              : undefined;
          const manufacturers = new Set(ride.manufacturerIds);
          if (model) manufacturers.add(model.manufacturerId);
          for (const credit of ride.companiesInvolved ?? []) {
            if (credit.role === "manufacturer") manufacturers.add(credit.orgId);
          }
          const metrics = ride.trajectory?.metrics;
          attractionRow({
            ...location,
            id: ride.id,
            park_id: park.id,
            park: park.name,
            name: ride.name,
            url: url + "/" + ride.slug,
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
            track_material: rideMaterials(model, models, ride.trajectory).trackMaterial,
            speed_kmh: metrics?.maxSpeedKmh,
            height_m: metrics?.heightM,
            drop_m: metrics?.dropM,
            length_m: ride.trajectory?.lengthM,
            inversions: metrics?.inversionsCount,
            min_height_cm: ride.heightRestrictionCm?.min,
            riders_per_hour: ride.capacity?.ridersPerHour,
          });
          installations++;
        }
      }
      db.exec(
        "CREATE UNIQUE INDEX park_id ON parks(id); CREATE INDEX by_park ON attractions(park_id); COMMIT",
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
