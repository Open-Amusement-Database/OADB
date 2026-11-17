import type { RelationshipDefinition } from "./collections";

type RecordValue = Record<string, unknown>;

export function valuesAtPath(value: unknown, segments: string[]): unknown[] {
  if (!segments.length) return [value];
  if (segments[0] === "*")
    return Array.isArray(value)
      ? value.flatMap((item) => valuesAtPath(item, segments.slice(1)))
      : [];
  return value && typeof value === "object"
    ? valuesAtPath((value as RecordValue)[segments[0]], segments.slice(1))
    : [];
}

export function historyReferences(data: RecordValue, relationships: RelationshipDefinition[]) {
  const references: { relation: RelationshipDefinition; field: string; value: string }[] = [];
  function visit(subject: unknown, prefix: string[]) {
    if (Array.isArray(subject)) {
      subject.forEach((item, index) => visit(item, [...prefix, String(index)]));
    } else if (subject && typeof subject === "object") {
      for (const [key, child] of Object.entries(subject)) {
        if (key !== "history") {
          visit(child, [...prefix, key]);
          continue;
        }
        if (!Array.isArray(child)) continue;
        child.forEach((event, eventIndex) => {
          (event.changes ?? []).forEach((change: RecordValue, index: number) => {
            if (typeof change.path !== "string") return;
            const changed = [...prefix, ...change.path.split(".")];
            for (const relation of relationships) {
              const segments = relation.path.split(".");
              if (
                changed.length > segments.length ||
                !changed.every((part, n) => segments[n] === part || segments[n] === "*")
              )
                continue;
              for (const side of ["oldValue", "newValue"]) {
                for (const value of valuesAtPath(change[side], segments.slice(changed.length))) {
                  if (typeof value === "string" && value)
                    references.push({
                      relation,
                      field: [
                        ...prefix,
                        "history",
                        String(eventIndex),
                        "changes",
                        String(index),
                        side,
                        ...segments.slice(changed.length),
                      ].join("."),
                      value,
                    });
                }
              }
            }
          });
        });
      }
    }
  }
  visit(data, []);
  return references;
}
