// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { preserveStudioOnContentReload } from "./src/studio/vite-plugin-admin-hmr";
import { studioPhotoRecognition } from "./src/studio/server/vite-plugin-photo-recognition";

// https://astro.build/config
export default defineConfig({
  experimental: { incrementalBuild: true, parallelPrerender: { workers: 3 } },
  redirects: {
    "/ride-models/powered-coaster": "/ride-models/mack-powered-coaster",
    "/parks/skara-sommarland/skara-sune-kaos-pa-campingen":
      "/parks/skara-sommarland/shows/skara-sune-kaos-pa-campingen",
    "/parks/mirapolis/pirat-mirapolis": "/parks/mirapolis/bateau-pirate-mirapolis",
    "/parks/mirapolis/gabarots-mirapolis": "/parks/mirapolis/caravelles-mirapolis",
    "/parks/efteling/pandavision": "/parks/efteling/shows/pandavision",
    "/parks/efteling/vogelrok": "/parks/efteling/vogel-rok",
  },
  vite: {
    optimizeDeps: {
      exclude: ["maplibre-gl"],
    },
    plugins: [preserveStudioOnContentReload(), studioPhotoRecognition(), tailwindcss()],
  },
});
