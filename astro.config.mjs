// @ts-check
import { defineConfig } from "astro/config";
import netlify from "@astrojs/netlify";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { collectionNames } from "./src/studio/core/collections";
import { preserveStudioOnContentReload } from "./src/studio/vite-plugin-admin-hmr";
import { studioPhotoRecognition } from "./src/studio/server/vite-plugin-photo-recognition";

// Standalone Netlify builds use "0" as a placeholder. Only pin assets to real deploys.
if (process.env.DEPLOY_ID === "0") delete process.env.DEPLOY_ID;

// https://astro.build/config
export default defineConfig({
  site: "https://oadb.fyi",
  adapter: netlify(),
  integrations: [sitemap({ filter: (url) => !/^\/(?:admin|discoveries)(?:\/|$)/.test(new URL(url).pathname) })],
  experimental: { incrementalBuild: true, parallelPrerender: { workers: 3 } },
  redirects: {
    "/organizations/zamperla/ride-models/zamperla-rio-grande-train": "/organizations/zamperla/ride-models/rio-grande-train",
    "/organizations/asahi-tec/ride-models/asahi-tec-benkei": "/organizations/asahi-engineering/ride-models/asahi-tec-benkei",
    "/organizations/asahi-tec/ride-models/asahi-tec-benkei-600": "/organizations/asahi-engineering/ride-models/asahi-tec-benkei-600",
    "/parks/bobbejaanland/tornado": "/parks/bobbejaanland/rallus",
    "/rides/neptune-alameda-scenic-railway": "/parks/neptune-beach/neptune-alameda-scenic-railway",
    "/parks/bundoran-adventure-park/bundoran-adventure-park-peoples-mover": "/parks/bundoran-adventure-park/currys-funpark-salthill-peoples-mover",
    "/parks/tramore-amusement-leisure-park/tramore-amusement-leisure-park-fun-mouse": "/parks/tramore-amusement-leisure-park/currys-funpark-salthill-fun-mouse",
    "/rides/tramore-amusement-leisure-park-fun-mouse": "/rides/currys-funpark-salthill-fun-mouse",
    "/organizations/rj-lakin": "/organizations/r-j-lakin",
    "/organizations/rj-lakin/ride-models/rj-lakin-speedway": "/organizations/r-j-lakin/ride-models/r-j-lakin-speedway",
    "/rides": "/attractions",
    "/parks/alpincenter-bottrop": "/rides/alpincenter-bottrop-sommerrodelbahn",
    "/parks/alpincenter-bottrop/rides": "/rides/alpincenter-bottrop-sommerrodelbahn",
    "/parks/alpincenter-bottrop/alpincenter-bottrop-sommerrodelbahn": "/rides/alpincenter-bottrop-sommerrodelbahn",
    "/parks/childrens-museum-of-memphis": "/rides/q30594014",
    "/parks/childrens-museum-of-memphis/rides": "/rides/q30594014",
    "/parks/childrens-museum-of-memphis/memphis-grand-carousel": "/rides/q30594014",
    "/parks/skistar-hammarbybacken": "/rides/hammarbybacken-mountain-coaster",
    "/parks/skistar-hammarbybacken/rides": "/rides/hammarbybacken-mountain-coaster",
    "/parks/skistar-hammarbybacken/hammarbybacken-mountain-coaster": "/rides/hammarbybacken-mountain-coaster",
    "/parks/wheeler-riverfront-plaza": "/rides/wheeler-ferris-wheel",
    "/parks/wheeler-riverfront-plaza/rides": "/rides/wheeler-ferris-wheel",
    "/parks/wheeler-riverfront-plaza/wheeler-ferris-wheel": "/rides/wheeler-ferris-wheel",
    "/parks/arima-wanwan-land": "/rides/wanda-train-arima-wanwan-land",
    "/parks/arima-wanwan-land/rides": "/rides/wanda-train-arima-wanwan-land",
    "/parks/arima-wanwan-land/wanda-train-arima-wanwan-land": "/rides/wanda-train-arima-wanwan-land",
    "/parks/santome-konjaku-mura": "/rides/yamayuri-railway-santome-konjaku-mura",
    "/parks/santome-konjaku-mura/rides": "/rides/yamayuri-railway-santome-konjaku-mura",
    "/parks/santome-konjaku-mura/yamayuri-railway-santome-konjaku-mura": "/rides/yamayuri-railway-santome-konjaku-mura",
    "/parks/gold-park-kushikino": "/rides/mine-shuttle-gold-park-kushikino",
    "/parks/gold-park-kushikino/rides": "/rides/mine-shuttle-gold-park-kushikino",
    "/parks/gold-park-kushikino/mine-shuttle-gold-park-kushikino": "/rides/mine-shuttle-gold-park-kushikino",
    "/parks/tokyo-disney-resort": "/resorts/tokyo-disney-resort",
    "/parks/tokyo-disney-resort/rides": "/resorts/tokyo-disney-resort",
    "/rides/express-train-adventure-city": "/parks/adventure-city/express-train-adventure-city",
    "/parks/knightlys-fun-park/knightlys-fun-park-runaway-mine-train": "/parks/knightlys-fun-park/knightlys-fun-park-gold-mine-express",
    "/parks/kure-portopialand/magic-carpet": "/parks/kure-portopialand/flying-carpet",
    "/rides/south-sabahiya-park-euro-coaster": "/rides/riyadh-ww-euro-coaster",
    "/parks/funland-tropicana-weston/south-sabahiya-park-euro-coaster": "/parks/funland-tropicana-weston/riyadh-ww-euro-coaster",
    "/parks/riyadh-winter-wonderland/south-sabahiya-park-euro-coaster": "/parks/riyadh-winter-wonderland/riyadh-ww-euro-coaster",
    "/rides/currys-funpark-salthill-magic-mouse": "/rides/tramore-amusement-leisure-park-magic-mouse",
    "/parks/fantasy-island/currys-funpark-salthill-magic-mouse": "/parks/fantasy-island/tramore-amusement-leisure-park-magic-mouse",
    "/parks/tramore-amusement-leisure-park/currys-funpark-salthill-magic-mouse": "/parks/tramore-amusement-leisure-park/tramore-amusement-leisure-park-magic-mouse",
    "/parks/pleasure-island-family-theme-park/alton-towers-astroglide": "/parks/pleasure-island-family-theme-park/pleasure-island-astra-slide",
    "/parks/toverland/villa-phobia": "/parks/toverland/villa-fiasko",
    "/parks/six-flags-fiesta-texas/spinnaker": "/parks/six-flags-fiesta-texas/wagon-wheel",
    "/parks/indiana-beach/la-feria-cascabel": "/parks/la-feria-chapultepec-magico/la-feria-cascabel",
    "/ride-models/intamin-rapids-ride": "/organizations/intamin/ride-models/rapids-ride",
    "/rides/cedar-point-midway-carousel": "/parks/cedar-point/cedar-point-midway-carousel",
    "/ride-models/powered-coaster": "/organizations/mack-rides/ride-models/mack-powered-coaster",
    "/parks/skara-sommarland/skara-sune-kaos-pa-campingen":
      "/parks/skara-sommarland/shows/skara-sune-kaos-pa-campingen",
    "/parks/mirapolis/pirat-mirapolis": "/parks/mirapolis/bateau-pirate-mirapolis",
    "/parks/mirapolis/gabarots-mirapolis": "/parks/mirapolis/caravelles-mirapolis",
    "/rides/cedar-point-kiddy-kingdom-carousel": "/parks/cedar-point/cedar-point-kiddy-kingdom-carousel",
    "/parks/efteling/pandavision": "/parks/efteling/shows/pandavision",
    "/parks/efteling/vogelrok": "/parks/efteling/vogel-rok",
  },
  vite: {
    server: {
      // Dev and preview serve Studio at the requested URL, just like the Netlify rewrite.
      proxy: {
        [`^/admin/(?:${[...collectionNames, "contribute", "locations"].join("|")})(?:[/?]|$)`]: {
          bypass: () => "/admin/",
        },
      },
    },
    optimizeDeps: {
      exclude: ["maplibre-gl"],
    },
    plugins: [preserveStudioOnContentReload(), studioPhotoRecognition(), tailwindcss()],
  },
});
