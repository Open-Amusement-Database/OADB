import { describe, expect, it } from "vitest";
import { uploadedImagePath } from "./editor";

describe("image upload paths", () => {
  it("creates a stable upload path from the image id", () => {
    expect(uploadedImagePath("image-id", "photo.PNG", "image/png")).toBe("/uploads/image-id.png");
  });

  it("preserves an existing basename when replacing the file", () => {
    expect(
      uploadedImagePath("image-id", "replacement.webp", "image/webp", "/uploads/custom.jpg"),
    ).toBe("/uploads/custom.webp");
  });

  it("uses the MIME type when the file has no extension", () => {
    expect(uploadedImagePath("image-id", "photo", "image/avif")).toBe("/uploads/image-id.avif");
  });
});
