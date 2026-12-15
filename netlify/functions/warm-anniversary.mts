import type { Config, Context } from "@netlify/functions";
import { anniversaryPath } from "../../src/lib/anniversary-path";

// 10:00 UTC is midnight in the first time zone to start a new day (UTC+14).
export const config: Config = { schedule: "0 10 * * *" };

export default async function warmAnniversary(_request: Request, { site }: Context) {
  const path = anniversaryPath(new Date(), 14 * 60);
  const response = await fetch(new URL(path, site.url));
  if (!response.ok) throw new Error(`Failed to warm ${path} (${response.status})`);
  await response.text();
}
