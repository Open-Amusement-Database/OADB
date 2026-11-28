import { z } from "astro/zod";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export const historyValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(historyValueSchema),
    z.record(z.string(), historyValueSchema),
  ]),
);

export function unwrapHistorySchema(schema: z.core.$ZodType): z.core.$ZodType {
  while (
    schema instanceof z.ZodOptional ||
    schema instanceof z.ZodNullable ||
    schema instanceof z.ZodDefault
  ) {
    schema = schema.unwrap();
  }
  return schema;
}

export function historyFieldSchemas(schema: z.core.$ZodType, path: string): z.core.$ZodType[] {
  if (!path) return [schema];
  const current = unwrapHistorySchema(schema);
  const [head, ...tail] = path.split(".");
  if (current instanceof z.ZodUnion)
    return current.options.flatMap((option) => historyFieldSchemas(option, path));
  if (current instanceof z.ZodObject) {
    const shape = current.shape;
    const child = Object.hasOwn(shape, head) ? shape[head] : undefined;
    return child ? historyFieldSchemas(child, tail.join(".")) : [];
  }
  if (current instanceof z.ZodArray && /^\d+$/.test(head))
    return historyFieldSchemas(current.element, tail.join("."));
  if (current instanceof z.ZodRecord && z.safeParse(current.keyType, head).success)
    return historyFieldSchemas(current.valueType, tail.join("."));
  return [];
}

export function historyFieldPaths(schema: z.core.$ZodType, prefix = ""): string[] {
  const current = unwrapHistorySchema(schema);
  if (current instanceof z.ZodUnion)
    return [
      ...new Set(
        current.options.flatMap((option) => historyFieldPaths(option, prefix)),
      ),
    ];
  if (!(current instanceof z.ZodObject)) return [];
  return Object.entries(current.shape as Record<string, z.core.$ZodType>)
    .filter(([key]) => !["history", "id"].includes(key))
    .flatMap(([key, child]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return [path, ...historyFieldPaths(child, path)];
    });
}

// Validate each history against its subject, including embedded stations and water parks.
export function withHistoryValidation<T extends z.ZodType>(schema: T): T {
  return schema.superRefine((record, context) => {
    function visit(value: unknown, subjectSchema: z.core.$ZodType, prefix: (string | number)[]) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        const array = unwrapHistorySchema(subjectSchema);
        if (array instanceof z.ZodArray)
          value.forEach((item, index) => visit(item, array.element, [...prefix, index]));
        return;
      }
      const subject = value as Record<string, unknown>;
      if (Array.isArray(subject.history))
        subject.history.forEach((event, eventIndex) => {
          for (const [changeIndex, change] of (event.changes ?? []).entries()) {
            const path = [...prefix, "history", eventIndex, "changes", changeIndex];
            const fields = historyFieldSchemas(subjectSchema, change.path);
            if (!fields.length) {
              context.addIssue({
                code: "custom",
                path: [...path, "path"],
                message: `Unknown history field '${change.path}'`,
              });
              continue;
            }
            for (const key of ["oldValue", "newValue"] as const) {
              const candidate = change[key];
              if (candidate === undefined) continue;
              // Explicit null means the field was absent; omission means it is unknown.
              if (
                !fields.some(
                  (field) => z.safeParse(field, candidate === null ? undefined : candidate).success,
                )
              )
                context.addIssue({
                  code: "custom",
                  path: [...path, key],
                  message: `Invalid historical value for '${change.path}'`,
                });
            }
          }
        });
      for (const [key, child] of Object.entries(subject)) {
        if (key === "history") continue;
        const fields = historyFieldSchemas(subjectSchema, key);
        if (fields[0]) visit(child, fields[0], [...prefix, key]);
      }
    }
    visit(record, schema, []);
  });
}
