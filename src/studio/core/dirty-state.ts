let dirty = false;

export function setEditorDirty(value: boolean) {
  dirty = value;
}

export function hasUnsavedChanges() {
  return dirty;
}

export function handleBeforeUnload(event: BeforeUnloadEvent) {
  if (!dirty) return;
  event.preventDefault();
  Reflect.set(event, "returnValue", "");
}

export function installBeforeUnloadGuard() {
  window.addEventListener("beforeunload", handleBeforeUnload);
}

export function comparableFormValues(values: Record<string, unknown>) {
  return JSON.stringify(values, (key, value) => {
    if (key === "activeTab") return undefined;
    if (typeof File !== "undefined" && value instanceof File)
      return {
        name: value.name,
        size: value.size,
        type: value.type,
        lastModified: value.lastModified,
      };
    return value;
  });
}
