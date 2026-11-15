import { gps } from "exifr";
import type { PhotoLocation } from "./photos";

export async function preparePhoto(file: File): Promise<{ file: Blob; location?: PhotoLocation }> {
  if (!file.size || file.size > 30 * 1024 * 1024)
    throw new Error("Choose a photo no larger than 30 MB.");
  let location: PhotoLocation | undefined;
  try {
    const coordinates = await gps(file);
    if (
      coordinates &&
      Number.isFinite(coordinates.latitude) &&
      Number.isFinite(coordinates.longitude) &&
      Math.abs(coordinates.latitude) <= 90 &&
      Math.abs(coordinates.longitude) <= 180
    )
      location = { lat: coordinates.latitude, lng: coordinates.longitude };
  } catch {
    /* Missing or unreadable metadata still allows manual assignment. */
  }
  let source: Blob = file;
  if (/\.(heic|heif)$/i.test(file.name) || /image\/hei[cf]/i.test(file.type)) {
    const { heicTo } = await import("heic-to");
    source = await heicTo({ blob: file, type: "image/jpeg", quality: 0.92 });
  }
  const url = URL.createObjectURL(source);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser could not prepare the photo.");
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const prepared = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Could not prepare this photo."))),
        "image/jpeg",
        0.88,
      ),
    );
    if (prepared.size > 3 * 1024 * 1024)
      throw new Error("This photo is too large after resizing. Try a smaller photo.");
    return { file: prepared, location };
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? `Could not read ${file.name}: ${error.message}`
        : `Could not read ${file.name}. Try exporting it as JPEG.`,
    );
  } finally {
    image.src = "";
    URL.revokeObjectURL(url);
  }
}

export async function recognitionImage(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the photo for recognition."));
    reader.readAsDataURL(file);
  });
}
