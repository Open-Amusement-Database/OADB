import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

// Bundle the worker and its imports; MapLibre's runtime URL is invisible to Vite.
setWorkerUrl(workerUrl);

export * from "maplibre-gl";
