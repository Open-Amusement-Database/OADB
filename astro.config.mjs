// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Map([
  ["image/avif", ".avif"],
  ["image/gif", ".gif"],
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

/** @returns {import("vite").Plugin} */
function inlineImageApi() {
  return {
    name: "oadb-inline-image-api",
    configureServer(server) {
      server.middlewares.use("/admin/api/images", async (request, response, next) => {
        if (request.method !== "POST") return next();

        try {
          const chunks = [];
          let size = 0;
          for await (const chunk of request) {
            size += chunk.length;
            if (size > MAX_IMAGE_BYTES * 1.5) throw new Error("Request is too large.");
            chunks.push(chunk);
          }

          const payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          const extension = ALLOWED_IMAGE_TYPES.get(payload.type);
          const attribution =
            typeof payload.attribution === "string" ? payload.attribution.trim() : "";
          const file = Buffer.from(payload.data ?? "", "base64");

          if (!extension) throw new Error("Use an AVIF, GIF, JPEG, PNG, or WebP image.");
          if (!attribution) throw new Error("Attribution is required.");
          if (!file.length) throw new Error("Choose an image file.");
          if (file.length > MAX_IMAGE_BYTES) throw new Error("The image must be 15 MB or smaller.");

          const id = crypto.randomUUID();
          const fileName = `${id}${extension}`;
          const image = {
            id,
            draft: true,
            path: `/uploads/${fileName}`,
            attribution,
            ...(payload.attributionUrl && { attributionUrl: payload.attributionUrl }),
            ...(payload.licenseName && { licenseName: payload.licenseName }),
            ...(payload.licenseUrl && { licenseUrl: payload.licenseUrl }),
          };
          const uploadsDirectory = path.join(process.cwd(), "public", "uploads");
          const imagesDirectory = path.join(process.cwd(), "src", "content", "images");

          await Promise.all([
            mkdir(uploadsDirectory, { recursive: true }),
            mkdir(imagesDirectory, { recursive: true }),
          ]);
          await writeFile(path.join(uploadsDirectory, fileName), file, { flag: "wx" });
          await writeFile(
            path.join(imagesDirectory, `${id}.json`),
            `${JSON.stringify(image, null, 2)}\n`,
            { flag: "wx" },
          );

          response.statusCode = 201;
          response.setHeader("content-type", "application/json; charset=utf-8");
          response.end(JSON.stringify({ image }));
        } catch (error) {
          response.statusCode = 400;
          response.setHeader("content-type", "application/json; charset=utf-8");
          response.end(
            JSON.stringify({ error: error instanceof Error ? error.message : "Invalid request." }),
          );
        }
      });
    },
  };
}

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss(), inlineImageApi()],
    resolve: {
      alias: {
        // Use the local Sveltia CMS fork (with GitHub open authoring support) at runtime; the
        // npm package remains installed to provide type declarations. Build the fork with
        // `pnpm cms:build` before running `astro build` or `astro dev`.
        "@sveltia/cms": new URL("./vendor/sveltia-cms/package/dist/sveltia-cms.mjs", import.meta.url)
          .pathname,
      },
    },
  },
});
