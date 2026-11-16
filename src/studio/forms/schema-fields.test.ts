import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectionNames, collections } from "../core/collections";
import { serializeRecord } from "../core/repository";
import { normalizeRecord, schemaFields, stringArrayValue } from "./schema-fields";

const emptyState = { entries: [], files: [], revision: "test", backend: {} } as never;

describe("schema form coverage", () => {
  it("supports ride-model hierarchies and custom configurations", () => {
    const model = {
      id: "test-model",
      slug: "test-model",
      draft: true,
      name: "Test Model",
      manufacturerId: "test-manufacturer",
    };
    expect(collections.rideModels.schema.safeParse(model).success).toBe(true);
    expect(
      collections.rideModels.schema.safeParse({ ...model, parentRideModelId: model.id }).success,
    ).toBe(false);

    const attraction = {
      id: "test-attraction",
      slug: "test-attraction",
      draft: true,
      parkId: "test-park",
      name: "Test Attraction",
      status: "operating",
    };
    for (const rideModel of [
      "unknown",
      "notApplicable",
      { rideModelId: model.id },
      { rideModelId: model.id, customConfiguration: true },
    ])
      expect(collections.attractions.schema.safeParse({ ...attraction, rideModel }).success).toBe(
        true,
      );
    expect(
      collections.attractions.schema.safeParse({
        ...attraction,
        rideModel: { rideModelId: model.id, customConfiguration: false },
      }).success,
    ).toBe(false);
    expect(
      collections.attractions.schema.safeParse({
        ...attraction,
        rideModel: { rideModelId: model.id, configuration: "custom" },
      }).success,
    ).toBe(false);
    expect(
      collections.attractions.schema.safeParse({ ...attraction, manufacturerModel: "legacy" })
        .success,
    ).toBe(false);
  });

  it("supports theming organisations on attractions", () => {
    const attraction = {
      id: "test-attraction",
      slug: "test-attraction",
      draft: true,
      parkId: "test-park",
      name: "Test Attraction",
      status: "operating",
      companiesInvolved: [{ orgId: "joravision", role: "theming", notes: "Ride theming" }],
    };

    expect(collections.attractions.schema.safeParse(attraction).success).toBe(true);
    expect(collections.attractions.relationships).toContainEqual({
      path: "companiesInvolved.*.orgId",
      collection: "organizations",
      multiple: true,
    });
  });

  it("supports named multi-course attraction configurations without course IDs", () => {
    const attraction = {
      id: "test-attraction",
      slug: "test-attraction",
      draft: true,
      parkId: "test-park",
      name: "Test Attraction",
      status: "operating",
      courses: [{ name: "Water" }, { name: "Fire" }],
    };

    expect(collections.attractions.schema.safeParse(attraction).success).toBe(true);
    expect(
      collections.attractions.schema.safeParse({
        ...attraction,
        courses: [{ name: "Left" }, { name: "left" }],
      }).success,
    ).toBe(false);
    const coursesField = schemaFields(collections.attractions, emptyState, {}).find(
      (field) => field.name === "courses",
    );
    expect(coursesField).toMatchObject({
      kind: "array",
      of: expect.arrayContaining([
        expect.objectContaining({
          name: "name",
          tooltip: expect.stringContaining("official course name"),
        }),
      ]),
    });
  });

  it("edits known and sentinel ride-model values in Studio", () => {
    const fields = schemaFields(collections.attractions, emptyState, {
      rideModel: { rideModelId: "test-model", customConfiguration: true },
    });
    expect(fields.find((field) => field.name === "rideModel.__variant")).toMatchObject({
      kind: "select",
      options: ["unknown", "notApplicable", "known"],
      defaultValue: "known",
    });
    expect(fields.find((field) => field.name === "rideModel.rideModelId")).toMatchObject({
      kind: "select",
      tooltip: expect.stringContaining("most specific known model"),
    });
    expect(fields.find((field) => field.name === "rideModel.customConfiguration")).toMatchObject({
      kind: "checkbox",
      tooltip: expect.stringContaining("custom installation"),
    });
    expect(
      schemaFields(collections.rideModels, emptyState, {}).find(
        (field) => field.name === "parentRideModelId",
      ),
    ).toMatchObject({ tooltip: expect.stringContaining("broader manufacturer model family") });
    expect(
      normalizeRecord(collections.attractions.schema as never, {
        "rideModel.__variant": "known",
        "rideModel.rideModelId": "test-model",
        "rideModel.customConfiguration": true,
      }),
    ).toEqual({ rideModel: { rideModelId: "test-model", customConfiguration: true } });
    expect(
      normalizeRecord(collections.attractions.schema as never, {
        "rideModel.__variant": "known",
        "rideModel.rideModelId": "test-model",
        "rideModel.customConfiguration": false,
      }),
    ).toEqual({ rideModel: { rideModelId: "test-model", customConfiguration: undefined } });
    expect(
      normalizeRecord(collections.attractions.schema as never, {
        "rideModel.__variant": "unknown",
      }),
    ).toEqual({ rideModel: "unknown" });
  });

  it("accepts the optional coarse attraction environment", () => {
    const attraction = {
      id: "test-attraction",
      slug: "test-attraction",
      draft: true,
      parkId: "test-park",
      name: "Test Attraction",
      status: "operating",
    };

    for (const environment of ["indoor", "outdoor", "mixed"])
      expect(collections.attractions.schema.safeParse({ ...attraction, environment }).success).toBe(
        true,
      );
    expect(
      collections.attractions.schema.safeParse({ ...attraction, environment: "covered" }).success,
    ).toBe(false);
  });

  it("accepts optional trajectory mechanics without an attraction type", () => {
    const attraction = {
      id: "test-attraction",
      slug: "test-attraction",
      draft: true,
      parkId: "test-park",
      name: "Test Attraction",
      status: "operating",
      trajectory: {
        guidance: ["track", "programmed"],
        propulsion: ["chainLift", "gravity", "flywheelLaunch"],
      },
    };

    expect(collections.attractions.schema.safeParse(attraction).success).toBe(true);
    expect(
      collections.attractions.schema.safeParse({ ...attraction, type: "rollerCoaster" }).success,
    ).toBe(false);
    expect(
      collections.attractions.schema.safeParse({
        ...attraction,
        trajectory: { propulsion: ["gravity", "gravity"] },
      }).success,
    ).toBe(false);
  });

  it("links trajectory elements to trajectory-element taxonomy entries", () => {
    expect(collections.attractions.relationships).toContainEqual({
      path: "trajectory.elements.*.elementId",
      collection: "taxonomy",
      taxonomyKind: "trajectoryElement",
    });
  });

  it("normalizes empty and scalar relationship widget values", () => {
    expect(stringArrayValue(undefined)).toEqual([]);
    expect(stringArrayValue("")).toEqual([]);
    expect(stringArrayValue("existing-image")).toEqual(["existing-image"]);
    expect(stringArrayValue(["first", "second"])).toEqual(["first", "second"]);
  });

  it("represents every persisted top-level field in every collection", () => {
    for (const name of collectionNames) {
      const folder = collections[name].folder;
      const persistedKeys = new Set<string>();
      for (const file of readdirSync(folder).filter((file) => file.endsWith(".json"))) {
        const value = JSON.parse(readFileSync(`${folder}/${file}`, "utf8"));
        Object.keys(value).forEach((key) => persistedKeys.add(key));
      }
      const fields = schemaFields(collections[name], emptyState, {});
      const represented = new Set(fields.map((field) => field.name.split(".")[0]));
      for (const key of persistedKeys) expect(represented, `${name}.${key}`).toContain(key);
    }
  });

  it("opens every current record and serializes it without semantic changes", () => {
    for (const name of collectionNames) {
      const definition = collections[name];
      for (const file of readdirSync(definition.folder).filter((file) => file.endsWith(".json"))) {
        const value = JSON.parse(readFileSync(`${definition.folder}/${file}`, "utf8"));
        expect(definition.schema.safeParse(value).success, `${name}/${file}`).toBe(true);
        expect(JSON.parse(serializeRecord(value))).toEqual(value);
      }
    }
  });

  it("uses nested modal records for discriminated history events", () => {
    const history = schemaFields(collections.attractions, emptyState, {}).find(
      (field) => field.name === "history",
    );
    expect(history?.kind).toBe("array");
    if (history?.kind === "array") {
      expect(history.of.some((field) => field.name === "kind" && field.kind === "select")).toBe(
        true,
      );
      expect(
        history.of.some((field) => field.name === "newStatus" && field.kind === "select"),
      ).toBe(true);
      expect(
        history.of.some((field) => field.name === "statusAfter" && field.kind === "select"),
      ).toBe(true);
    }
  });

  it("supports historical attraction status changes", () => {
    const attraction = {
      id: "seasonal-attraction",
      slug: "seasonal-attraction",
      draft: true,
      parkId: "test-park",
      name: "Seasonal attraction",
      status: "removed",
      history: [
        {
          date: "2002",
          kind: "statusChange",
          newStatus: "seasonal",
        },
      ],
    };

    expect(collections.attractions.schema.safeParse(attraction).success).toBe(true);
    expect(
      collections.attractions.schema.safeParse({
        ...attraction,
        history: [
          {
            date: "2002",
            kind: "statusChange",
            previousStatus: "seasonal",
            newStatus: "seasonal",
          },
        ],
      }).success,
    ).toBe(false);
  });

  it("attaches resulting statuses to attraction lifecycle events only", () => {
    const lifecycleEvent = {
      date: "2002",
      kind: "publicOpening",
      statusAfter: "seasonal",
    };
    const attraction = {
      id: "seasonal-attraction",
      slug: "seasonal-attraction",
      draft: true,
      parkId: "test-park",
      name: "Seasonal attraction",
      status: "removed",
      history: [lifecycleEvent],
    };
    const park = {
      id: "seasonal-park",
      slug: "seasonal-park",
      draft: true,
      name: "Seasonal park",
      status: "seasonal",
      address: { countryCode: "NL", locality: "Test" },
      history: [lifecycleEvent],
    };

    expect(collections.attractions.schema.safeParse(attraction).success).toBe(true);
    expect(collections.parks.schema.safeParse(park).success).toBe(false);
  });

  it("offers inline image creation for parks and organizations", () => {
    for (const name of ["parks", "organizations"] as const) {
      const fields = schemaFields(collections[name], emptyState, {});
      const uploadIndex = fields.findIndex((field) => field.name === "__newImages");
      const imagesIndex = fields.findIndex((field) => field.name === "imageIds");
      expect(uploadIndex, name).toBeGreaterThanOrEqual(0);
      expect(imagesIndex, name).toBeGreaterThan(uploadIndex);
      expect(
        fields.some((field) => field.name === "primaryImageId"),
        name,
      ).toBe(true);
    }
  });

  it("renders park image relationships as selectors with pending image options", async () => {
    const fields = schemaFields(collections.parks, emptyState, {});
    const imageIds = fields.find((field) => field.name === "imageIds");
    const primaryImageId = fields.find((field) => field.name === "primaryImageId");
    expect(imageIds?.kind).toBe("select");
    expect(primaryImageId?.kind).toBe("select");
    if (imageIds?.kind !== "select" || primaryImageId?.kind !== "select") return;
    expect(imageIds.multiple).toBe(true);
    expect(imageIds.displayName).toBe("Attached images");
    expect(primaryImageId.displayName).toBe("Primary image");

    const pending = {
      file: new File(["image"], "new-entrance.jpg", { type: "image/jpeg" }),
      metadata: { id: "pending-image", attribution: "Photographer" },
      previewUrl: "blob:preview",
    };
    const options =
      typeof imageIds.options === "function"
        ? await imageIds.options({ data: { __newImages: [pending] } } as never)
        : await imageIds.options;
    expect(options).toContainEqual({
      value: "pending-image",
      label: "new-entrance.jpg (pending)",
    });
  });

  it("splits park editing into ordered main, water parks, history, and image tabs", () => {
    const fields = schemaFields(collections.parks, emptyState, {});
    expect([...new Set(fields.map((field) => field.tab))]).toEqual([
      "Main details",
      "Water parks",
      "History",
      "Images",
    ]);
    expect(fields.find((field) => field.name === "name")?.tab).toBe("Main details");
    expect(fields.find((field) => field.name === "history")?.tab).toBe("History");
    for (const name of ["__newImages", "imageIds", "primaryImageId"])
      expect(fields.find((field) => field.name === name)?.tab, name).toBe("Images");
  });

  it("splits attraction access, locations, stations, history, and images into dedicated tabs", () => {
    const fields = schemaFields(collections.attractions, emptyState, {});
    expect([...new Set(fields.map((field) => field.tab))]).toEqual([
      "Main details",
      "Access & capacity",
      "Locations",
      "Stations",
      "History",
      "Images",
    ]);
    expect(fields.find((field) => field.name === "heightRestrictionCm.minUnaccompanied")?.tab).toBe(
      "Access & capacity",
    );
    expect(fields.find((field) => field.name === "capacity.ridersPerHour")?.tab).toBe(
      "Access & capacity",
    );
    expect(fields.find((field) => field.name === "history")?.tab).toBe("History");
    for (const name of ["__newImages", "imageIds", "primaryImageId"])
      expect(fields.find((field) => field.name === name)?.tab, name).toBe("Images");
  });

  it("does not add tabs to other collection forms", () => {
    expect(
      schemaFields(collections.organizations, emptyState, {}).every((field) => !field.tab),
    ).toBe(true);
  });

  it("offers file upload in the image editor", () => {
    const fields = schemaFields(collections.images, emptyState, {});
    const uploadIndex = fields.findIndex((field) => field.name === "__imageFile");
    const commonsIndex = fields.findIndex((field) => field.name === "__commonsImage");
    const pathIndex = fields.findIndex((field) => field.name === "path");
    expect(uploadIndex).toBeGreaterThanOrEqual(0);
    expect(commonsIndex).toBeGreaterThan(uploadIndex);
    expect(pathIndex).toBeGreaterThan(commonsIndex);
    expect(pathIndex).toBeGreaterThan(uploadIndex);
    expect(fields[uploadIndex]?.kind).toBe("file");
    expect(fields[commonsIndex]?.kind).toBe("custom");
  });
});
