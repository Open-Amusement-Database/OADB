import { z } from "astro/zod";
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
      if (!context.element.dataset.initialized) {
        context.element.dataset.initialized = "true";
        const initial = context.field.defaultValue;
        context.setValue(typeof initial === "function" ? initial(context) : initial);
        return;
      }
      const path = String(context.data.path ?? "");
      const fingerprint = JSON.stringify(context.data[side]) ?? "unknown";
      if (
        context.element.dataset.path === path &&
        context.element.dataset.value === fingerprint &&
        context.element.firstChild
      )
        return;
      context.element.dataset.path = path;
      context.element.dataset.value = fingerprint;
      context.element.replaceChildren();
      const schema = subject && historyFieldSchemas(subject, path)[0];
      const field = schema && unwrapHistorySchema(schema);
      const type = field?._zod.def.type;
      const value = context.data[side];
      const mode = document.createElement("select");
      mode.setAttribute(
        "aria-label",
        `${side === "oldValue" ? "Previous" : "New"} value certainty`,
      );
      for (const [v, text] of [
        ["unknown", "Unknown"],
        ["value", "Known value"],
        ...(schema && z.safeParse(schema, undefined).success ? [["absent", "Field absent"]] : []),
      ]) {
        const option = document.createElement("option");
        option.value = v;
        option.textContent = text;
        mode.append(option);
      }
      mode.value = value === undefined ? "unknown" : value === null ? "absent" : "value";
      const complex = ["array", "object", "record", "union"].includes(type ?? "");
      const input = document.createElement(complex ? "textarea" : "input");
      input.setAttribute("aria-label", side === "oldValue" ? "Previous value" : "New value");
      if (input instanceof HTMLInputElement) {
        input.type = type === "number" ? "number" : "text";
        if (type === "number") input.step = "any";
      }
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
        : field instanceof z.ZodEnum
          ? field.options.map(String).map((v) => ({ value: v, label: v }))
          : type === "boolean"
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
          const next = mode.value === "absent" ? null : undefined;
          context.element.dataset.value = JSON.stringify(next) ?? "unknown";
          context.setValue(next);
          return;
        }
        try {
          const next =
            complex || type === "boolean"
              ? JSON.parse(input.value)
              : type === "number"
                ? input.value.trim()
                  ? Number(input.value)
                  : undefined
                : input.value;
          input.setCustomValidity("");
          context.element.dataset.value = JSON.stringify(next) ?? "unknown";
          context.setValue(next);
        } catch {
          input.setCustomValidity("Enter valid JSON");
          context.element.dataset.value = JSON.stringify(input.value);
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
    // The generic array editor treats null as an empty default; preserve absent vs unknown.
    mapFieldsOnEdit: (fields, entry) =>
      fields.map((field) =>
        field.name === "oldValue" || field.name === "newValue"
          ? { ...field, defaultValue: () => entry[field.name] }
          : field,
      ),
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
