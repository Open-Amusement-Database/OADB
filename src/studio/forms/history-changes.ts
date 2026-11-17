import type { FieldDescriptor } from "declarative-forms";
import { historyFieldPaths, historyFieldSchemas, unwrapHistorySchema } from "../../content/history";
import { collections, entryTitle, type CollectionDefinition } from "../core/collections";
import type { StudioState } from "../app";

export function historyChangesField(
  definition: CollectionDefinition,
  state: StudioState,
  scope: string,
  name: string,
): FieldDescriptor {
  const subjectPath = scope
    .replace(/\.(?:history)\.\*\.changes$/, "")
    .replace(/^history\.\*\.changes$/, "")
    .replaceAll("*", "0");
  const subject = subjectPath
    ? historyFieldSchemas(definition.schema, subjectPath)[0]
    : definition.schema;
  const paths = subject ? historyFieldPaths(subject) : [];
  const valueField = (side: "oldValue" | "newValue"): FieldDescriptor => ({
    name: side,
    displayName: side === "oldValue" ? "Previous value" : "New value",
    kind: "custom",
    reloadOnChangeOf: ["path"],
    render(context) {
      const path = String(context.data.path ?? "");
      if (context.element.dataset.path === path && context.element.firstChild) return;
      context.element.dataset.path = path;
      context.element.replaceChildren();
      const schema = subject && historyFieldSchemas(subject, path)[0];
      const field = schema && unwrapHistorySchema(schema);
      const type = field?._def.typeName;
      const value = context.data[side];
      const mode = document.createElement("select");
      mode.setAttribute(
        "aria-label",
        `${side === "oldValue" ? "Previous" : "New"} value certainty`,
      );
      for (const [v, text] of [
        ["unknown", "Unknown"],
        ["value", "Known value"],
        ...(schema?.safeParse(undefined).success ? [["absent", "Field absent"]] : []),
      ]) {
        const option = document.createElement("option");
        option.value = v;
        option.textContent = text;
        mode.append(option);
      }
      mode.value = value === undefined ? "unknown" : value === null ? "absent" : "value";
      const complex = ["ZodArray", "ZodObject", "ZodRecord", "ZodUnion"].includes(type ?? "");
      const input = document.createElement(complex ? "textarea" : "input");
      input.setAttribute("aria-label", side === "oldValue" ? "Previous value" : "New value");
      if (input instanceof HTMLInputElement) input.type = type === "ZodNumber" ? "number" : "text";
      input.value =
        value === undefined || value === null
          ? ""
          : complex
            ? JSON.stringify(value, null, 2)
            : String(value);
      input.hidden = mode.value !== "value";
      const relationPath = (subjectPath ? `${subjectPath}.${path}` : path).replace(
        /\.\d+(?=\.|$)/g,
        ".*",
      );
      const relation = definition.relationships.find(
        (r) => r.path === relationPath || r.path === `${relationPath}.*`,
      );
      const options = relation
        ? state.entries
            .filter(
              (e) =>
                e.collection === relation.collection &&
                (!relation.taxonomyKind || e.data.kind === relation.taxonomyKind),
            )
            .map((e) => ({
              value: String(e.data.id),
              label: entryTitle(collections[e.collection], e.data),
            }))
        : type === "ZodEnum"
          ? field!._def.values.map((v: string) => ({ value: v, label: v }))
          : type === "ZodBoolean"
            ? ["true", "false"].map((v) => ({ value: v, label: v }))
            : [];
      if (options.length && input instanceof HTMLInputElement) {
        const list = document.createElement("datalist");
        list.id = `history-values-${crypto.randomUUID()}`;
        for (const { value, label } of options) {
          const option = document.createElement("option");
          option.value = value;
          option.label = label;
          list.append(option);
        }
        input.setAttribute("list", list.id);
        context.element.append(list);
      }
      const hint = document.createElement("small");
      hint.textContent = complex
        ? "Use JSON for lists and objects. Unknown values can be left unspecified."
        : "Unknown values can be left unspecified.";
      function update() {
        input.hidden = mode.value !== "value";
        if (mode.value !== "value") {
          context.setValue(mode.value === "absent" ? null : undefined);
          return;
        }
        try {
          const next =
            complex || type === "ZodBoolean"
              ? JSON.parse(input.value)
              : type === "ZodNumber"
                ? input.value.trim()
                  ? Number(input.value)
                  : undefined
                : input.value;
          input.setCustomValidity("");
          context.setValue(next);
        } catch {
          input.setCustomValidity("Enter valid JSON");
          context.setValue(input.value);
        }
      }
      mode.addEventListener("change", update);
      input.addEventListener("input", update);
      context.element.append(mode, input, hint);
    },
  });
  return {
    name,
    displayName: "Changes",
    kind: "array",
    newButtonLabel: "Add change",
    renderEntry: (change) => String(change.path ?? "Field change"),
    of: [
      {
        name: "path",
        displayName: "Field",
        kind: "text",
        tooltip: "A dot-separated field path, such as name, status or trajectory.lengthM.",
        placeholder: paths.slice(0, 4).join(", "),
      },
      ...(["oldValue", "newValue"] as const).map(valueField),
    ],
  };
}
