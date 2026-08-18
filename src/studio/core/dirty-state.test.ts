import { afterEach, describe, expect, it, vi } from "vitest";
import {
  comparableFormValues,
  handleBeforeUnload,
  hasUnsavedChanges,
  setEditorDirty,
} from "./dirty-state";

describe("unsaved editor state", () => {
  afterEach(() => setEditorDirty(false));

  it("only prevents unloading while values are dirty", () => {
    const event = {
      preventDefault: vi.fn(),
      returnValue: undefined,
    } as unknown as BeforeUnloadEvent;
    handleBeforeUnload(event);
    expect(event.preventDefault).not.toHaveBeenCalled();

    setEditorDirty(true);
    handleBeforeUnload(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(Reflect.get(event, "returnValue")).toBe("");
    expect(hasUnsavedChanges()).toBe(true);
  });

  it("ignores tab navigation when comparing form values", () => {
    expect(comparableFormValues({ name: "Park", activeTab: "Identity" })).toBe(
      comparableFormValues({ name: "Park", activeTab: "History" }),
    );
  });
});
