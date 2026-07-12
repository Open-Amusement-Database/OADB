import { useEffect, useId, useState, type SyntheticEvent } from "react";

type CreatedImage = { id: string; path: string; attribution: string };
type EditorTarget = { collection: string; slug: string };

const PLACE_COLLECTIONS = new Set([
  "destinations",
  "districts",
  "restaurants",
  "shops",
  "parks",
  "attractions",
]);
let pending: { target?: EditorTarget; imageIds: string[] } = { imageIds: [] };

function currentEditorTarget(): EditorTarget | undefined {
  const match = window.location.pathname.match(/\/collections\/([^/]+)\/entries\/([^/]+)/);
  if (!match || !PLACE_COLLECTIONS.has(match[1])) return undefined;
  return { collection: match[1], slug: decodeURIComponent(match[2]) };
}

export function getPendingImageIds(collection: string, slug: string) {
  return pending.target?.collection === collection && pending.target.slug === slug
    ? pending.imageIds
    : [];
}

export function clearPendingImageIds() {
  pending = { imageIds: [] };
  window.dispatchEvent(new Event("oadb:inline-images-saved"));
}

export default function InlineImageCreator() {
  const dialogId = useId();
  const [target, setTarget] = useState(currentEditorTarget);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdImages, setCreatedImages] = useState<CreatedImage[]>([]);
  const [pendingIds, setPendingIds] = useState<string[]>([]);

  useEffect(() => {
    const interval = window.setInterval(() => setTarget(currentEditorTarget()), 500);
    const reset = () => {
      setPendingIds([]);
      setCreatedImages([]);
    };
    window.addEventListener("oadb:inline-images-saved", reset);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("oadb:inline-images-saved", reset);
    };
  }, []);

  if (!target || !["localhost", "127.0.0.1"].includes(window.location.hostname)) return null;

  const submit = async (event: SyntheticEvent<HTMLFormElement, SubmitEvent>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const form = event.currentTarget;

    try {
      const formData = new FormData(form);
      const file = formData.get("file");
      if (!(file instanceof File)) throw new Error("Choose an image file.");
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.addEventListener("load", () => resolve(String(reader.result)), { once: true });
        reader.addEventListener("error", () => reject(reader.error), { once: true });
        reader.readAsDataURL(file);
      });
      const response = await fetch("/admin/api/images", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: file.type,
          data: dataUrl.slice(dataUrl.indexOf(",") + 1),
          attribution: formData.get("attribution"),
          attributionUrl: formData.get("attributionUrl"),
          licenseName: formData.get("licenseName"),
          licenseUrl: formData.get("licenseUrl"),
        }),
      });
      const result = (await response.json()) as { image?: CreatedImage; error?: string };
      if (!response.ok || !result.image)
        throw new Error(result.error ?? "Could not create the image.");

      const imageIds = [...pendingIds, result.image.id];
      pending = { target, imageIds };
      setPendingIds(imageIds);
      setCreatedImages((images) => [...images, result.image as CreatedImage]);
      form.reset();
      setOpen(false);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not create the image.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} style={floatingButtonStyle}>
        Upload and attach image
      </button>
      {pendingIds.length > 0 && (
        <div style={pendingStyle}>
          {pendingIds.length} new {pendingIds.length === 1 ? "image" : "images"} will attach on
          save.
        </div>
      )}
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby={dialogId} style={backdropStyle}>
          <form onSubmit={submit} style={dialogStyle}>
            <h2 id={dialogId} style={{ margin: 0 }}>
              Add image
            </h2>
            <label style={fieldStyle}>
              Image file
              <input
                name="file"
                type="file"
                accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
                required
              />
            </label>
            <label style={fieldStyle}>
              Attribution
              <input name="attribution" required />
            </label>
            <label style={fieldStyle}>
              Attribution URL
              <input name="attributionUrl" type="url" />
            </label>
            <label style={fieldStyle}>
              License name
              <input name="licenseName" />
            </label>
            <label style={fieldStyle}>
              License URL
              <input name="licenseUrl" type="url" />
            </label>
            {createdImages.map((image) => (
              <small key={image.id}>Created {image.path}</small>
            ))}
            {error && <p style={{ color: "#b91c1c", margin: 0 }}>{error}</p>}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" disabled={submitting} onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={submitting} style={buttonStyle}>
                {submitting ? "Creating…" : "Create and attach"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

const buttonStyle = {
  border: "1px solid #64748b",
  borderRadius: 6,
  padding: "8px 12px",
  cursor: "pointer",
} as const;
const floatingButtonStyle = {
  ...buttonStyle,
  position: "fixed",
  right: 24,
  bottom: 24,
  zIndex: 900,
  background: "white",
  color: "#0f172a",
  boxShadow: "0 8px 24px rgb(0 0 0 / 25%)",
} as const;
const pendingStyle = {
  position: "fixed",
  right: 24,
  bottom: 72,
  zIndex: 900,
  padding: "6px 10px",
  borderRadius: 6,
  background: "white",
  color: "#0f172a",
  fontSize: 12,
} as const;
const backdropStyle = {
  position: "fixed",
  inset: 0,
  zIndex: 1000,
  display: "grid",
  placeItems: "center",
  padding: 20,
  background: "rgb(15 23 42 / 65%)",
} as const;
const dialogStyle = {
  display: "grid",
  gap: 14,
  width: "min(520px, 100%)",
  maxHeight: "90vh",
  overflow: "auto",
  padding: 20,
  borderRadius: 10,
  background: "white",
  color: "#0f172a",
  boxShadow: "0 20px 50px rgb(0 0 0 / 35%)",
} as const;
const fieldStyle = { display: "grid", gap: 5 } as const;
