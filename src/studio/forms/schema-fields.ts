import type { FieldDescriptor, FormValues } from "declarative-forms";
import type { CollectionDefinition, RelationshipDefinition } from "../core/collections";
import { entryTitle, collections } from "../core/collections";
import type { StudioState } from "../app";

type AnySchema = { _def: Record<string, any>; safeParse(value: unknown): any };

function unwrap(schema: AnySchema): { schema: AnySchema; optional: boolean } {
  let optional = false;
  while (
    ["ZodOptional", "ZodNullable", "ZodDefault", "ZodEffects"].includes(schema._def.typeName)
  ) {
    optional ||= schema._def.typeName !== "ZodEffects";
    schema = (schema._def.innerType ?? schema._def.schema) as AnySchema;
  }
  return { schema, optional };
}

function shapeOf(schema: AnySchema): Record<string, AnySchema> {
  const current = unwrap(schema).schema;
  if (current._def.typeName === "ZodDiscriminatedUnion") {
    const options = [...current._def.options.values()] as AnySchema[];
    return Object.assign({}, ...options.map((option) => shapeOf(option)));
  }
  return typeof current._def.shape === "function"
    ? current._def.shape()
    : (current._def.shape ?? {});
}

function typeName(schema: AnySchema) {
  return unwrap(schema).schema._def.typeName as string;
}
function label(name: string) {
  return name
    .split(".")
    .at(-1)!
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());
}
function pathPattern(path: string) {
  return path.replace(/\.\d+(?=\.|$)/g, ".*");
}
function relationFor(definition: CollectionDefinition, path: string) {
  return definition.relationships.find((relation) => relation.path === pathPattern(path));
}
function enumValues(schema: AnySchema): string[] {
  const current = unwrap(schema).schema;
  if (current._def.typeName === "ZodLiteral") return [String(current._def.value)];
  return current._def.values ?? current._def.options ?? [];
}
function relationOptions(state: StudioState, relation: RelationshipDefinition) {
  return state.entries
    .filter((entry) => entry.collection === relation.collection)
    .filter((entry) => !relation.taxonomyKind || entry.data.kind === relation.taxonomyKind)
    .map((entry) => ({
      value: String(entry.data.id),
      label: entryTitle(collections[entry.collection], entry.data),
    }))
    .sort((a, b) => String(a.label).localeCompare(String(b.label)));
}

export function flatten(value: Record<string, unknown>, prefix = "", output: FormValues = {}) {
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child && typeof child === "object" && !Array.isArray(child) && !(child instanceof File))
      flatten(child as Record<string, unknown>, path, output);
    else output[path] = child;
  }
  return output;
}

function setPath(target: Record<string, unknown>, path: string, value: unknown) {
  const segments = path.split(".");
  let current = target;
  for (const segment of segments.slice(0, -1))
    current = (current[segment] ??= {}) as Record<string, unknown>;
  current[segments.at(-1)!] = value;
}

function normalizeValue(schema: AnySchema, value: unknown): unknown {
  const current = unwrap(schema).schema;
  if (value === "" || value === undefined || value === null) return undefined;
  if (current._def.typeName === "ZodNumber")
    return typeof value === "number" ? value : Number(value);
  if (current._def.typeName === "ZodBoolean") return Boolean(value);
  if (current._def.typeName === "ZodArray") {
    const values = Array.isArray(value)
      ? value
      : String(value)
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean);
    return values.map((item) => normalizeValue(current._def.type, item));
  }
  if (current._def.typeName === "ZodObject" && value && typeof value === "object")
    return normalizeRecord(current, value as FormValues);
  return value;
}

export function normalizeRecord(schema: AnySchema, values: FormValues): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  const shape = shapeOf(schema);
  for (const [path, value] of Object.entries(values)) {
    if (path === "activeTab" || value === undefined || value === "") continue;
    const root = path.split(".")[0];
    const childSchema = shape[root];
    if (!childSchema) continue;
    if (path.includes(".")) setPath(output, path, value);
    else output[path] = normalizeValue(childSchema, value);
  }
  for (const [key, childSchema] of Object.entries(shape)) {
    if (output[key] && typeof output[key] === "object" && !Array.isArray(output[key]))
      output[key] = normalizeRecord(childSchema, flatten(output[key] as Record<string, unknown>));
  }
  return output;
}

function fieldsForShape(
  definition: CollectionDefinition,
  state: StudioState,
  shape: Record<string, AnySchema>,
  initial: FormValues,
  prefix = "",
): FieldDescriptor[] {
  return Object.entries(shape).flatMap(([name, originalSchema]): FieldDescriptor[] => {
    const path = prefix ? `${prefix}.${name}` : name;
    const { schema } = unwrap(originalSchema);
    const relation = relationFor(definition, path);
    const common = { name: path, displayName: label(path), defaultValue: initial[path] };
    if (name === "id")
      return [
        { ...common, tooltip: "Immutable identifier. New entries receive a UUID automatically." },
      ];
    if (relation)
      return [
        {
          ...common,
          kind: "select",
          multiple: typeName(schema) === "ZodArray",
          options: relationOptions(state, relation),
          placeholder: `Search ${collections[relation.collection].label.toLowerCase()}…`,
        },
      ];
    switch (schema._def.typeName) {
      case "ZodBoolean":
        return [{ ...common, kind: "checkbox", label: label(path) }];
      case "ZodNumber":
        return [{ ...common, type: "number" }];
      case "ZodEnum":
        return [{ ...common, kind: "select", options: enumValues(schema) }];
      case "ZodLiteral":
        return [];
      case "ZodObject":
        return fieldsForShape(definition, state, shapeOf(schema), initial, path);
      case "ZodArray": {
        const item = unwrap(schema._def.type).schema;
        if (item._def.typeName === "ZodObject")
          return [
            {
              ...common,
              kind: "array",
              of: fieldsForShape(definition, state, shapeOf(item), {}, ""),
              newButtonLabel: `Add ${label(name).toLowerCase()}`,
              renderEntry: (entry) =>
                String(entry.name ?? entry.date ?? Object.values(entry).find(Boolean) ?? "Entry"),
            },
          ];
        return [
          {
            ...common,
            kind: "textarea",
            allowNewlines: true,
            tooltip: "Enter comma-separated values.",
            defaultValue: Array.isArray(initial[path])
              ? (initial[path] as unknown[]).join(", ")
              : initial[path],
          },
        ];
      }
      default:
        return [
          {
            ...common,
            kind: name === "description" || name === "notes" ? "textarea" : "text",
            ...(name === "description" || name === "notes" ? { allowNewlines: true } : {}),
          },
        ];
    }
  });
}

export function schemaFields(
  definition: CollectionDefinition,
  state: StudioState,
  initialRecord: Record<string, unknown>,
): FieldDescriptor[] {
  const initial = flatten(initialRecord);
  const root = unwrap(definition.schema as AnySchema).schema;
  let shape = shapeOf(root);
  const fields = fieldsForShape(definition, state, shape, initial);
  if (root._def.typeName === "ZodDiscriminatedUnion") {
    const discriminator = root._def.discriminator as string;
    const options = [...root._def.options.keys()] as string[];
    const index = fields.findIndex((field) => field.name === discriminator);
    const discriminatorField: FieldDescriptor = {
      name: discriminator,
      displayName: label(discriminator),
      kind: "select",
      options,
      defaultValue: initial[discriminator] ?? options[0],
    };
    if (index >= 0) fields[index] = discriminatorField;
    else fields.unshift(discriminatorField);
    for (const field of fields)
      if (field.name.startsWith("coaster."))
        field.isActive = ({ data }) => data[discriminator] === "rollerCoaster";
  }
  return fields;
}
