import { recordRoutes } from "../../../../lib/api-records";

export const { prerender, getStaticPaths, GET } = recordRoutes("organizations");
