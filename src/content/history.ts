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
    z.number().finite(),
    z.boolean(),
    z.null(),
    z.array(historyValueSchema),
    z.record(historyValueSchema),
  ]),
);

export function unwrapHistorySchema(schema: z.ZodTypeAny): z.ZodTypeAny {
  while (["ZodOptional", "ZodNullable", "ZodDefault", "ZodEffects"].includes(schema._def.typeName))
    schema = schema._def.innerType ?? schema._def.schema;
  return schema;
}

export function historyFieldSchemas(schema: z.ZodTypeAny, path: string): z.ZodTypeAny[] {
  if (!path) return [schema];
  const current = unwrapHistorySchema(schema);
  const [head, ...tail] = path.split(".");
  if (["ZodUnion", "ZodDiscriminatedUnion"].includes(current._def.typeName))
    return [...current._def.options.values()].flatMap((option: z.ZodTypeAny) =>
      historyFieldSchemas(option, path),
    );
  if (current._def.typeName === "ZodObject") {
    const shape = current._def.shape();
    const child = Object.hasOwn(shape, head) ? shape[head] : undefined;
    return child ? historyFieldSchemas(child, tail.join(".")) : [];
  }
  if (current._def.typeName === "ZodArray" && /^\d+$/.test(head))
    return historyFieldSchemas(current._def.type, tail.join("."));
  if (current._def.typeName === "ZodRecord" && current._def.keyType.safeParse(head).success)
    return historyFieldSchemas(current._def.valueType, tail.join("."));
  return [];
}

export function historyFieldPaths(schema: z.ZodTypeAny, prefix = ""): string[] {
  const current = unwrapHistorySchema(schema);
  if (["ZodUnion", "ZodDiscriminatedUnion"].includes(current._def.typeName))
    return [
      ...new Set(
        [...current._def.options.values()].flatMap((option: z.ZodTypeAny) =>
          historyFieldPaths(option, prefix),
        ),
      ),
    ];
  if (current._def.typeName !== "ZodObject") return [];
  return Object.entries(current._def.shape() as Record<string, z.ZodTypeAny>)
    .filter(([key]) => !["history", "id"].includes(key))
    .flatMap(([key, child]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return [path, ...historyFieldPaths(child, path)];
    });
}

// Validate each history against its subject, including embedded stations and water parks.
export function withHistoryValidation<T extends z.ZodTypeAny>(schema: T): z.ZodEffects<T> {
  return schema.superRefine((record, context) => {
    function visit(value: unknown, subjectSchema: z.ZodTypeAny, prefix: (string | number)[]) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        const array = unwrapHistorySchema(subjectSchema);
        if (array._def.typeName === "ZodArray")
          value.forEach((item, index) => visit(item, array._def.type, [...prefix, index]));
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
                code: z.ZodIssueCode.custom,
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
                  (field) => field.safeParse(candidate === null ? undefined : candidate).success,
                )
              )
                context.addIssue({
                  code: z.ZodIssueCode.custom,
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
