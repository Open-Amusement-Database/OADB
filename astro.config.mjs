// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { preserveStudioOnContentReload } from "./src/studio/vite-plugin-admin-hmr";

// https://astro.build/config
export default defineConfig({
  vite: {
    optimizeDeps: {
      exclude: ["maplibre-gl"],
    },
    plugins: [preserveStudioOnContentReload(), tailwindcss()],
  },
});
