import type { APIRoute } from "astro";
import type { HistoryEvent } from "../content/schemas";
import { historicalNames } from "../lib/history-display";
import { getPublishedCollection } from "../lib/data";
import { getParkLocationLabel } from "../lib/entity-display";
import { getCountryName } from "../lib/countries";
import type { SearchEntry } from "../lib/search";

export const prerender = true;

export const GET: APIRoute = async () => {
  const [parks, attractions, shows, organizations, rideModels, events] = await Promise.all([
    getPublishedCollection("parks"),
    getPublishedCollection("attractions"),
    getPublishedCollection("shows"),
    getPublishedCollection("organizations"),
    getPublishedCollection("rideModels"),
    getPublishedCollection("events"),
  ]);
  const parkById = new Map(parks.map(({ data }) => [data.id, data]));
  const organizationById = new Map(organizations.map(({ data }) => [data.id, data]));
  const entries: SearchEntry[] = [];

  function add(
    data: { name: string; localName?: string; history: HistoryEvent[] },
    url: string,
    type: string,
    context: string,
  ) {
    const aliases = historicalNames(data.history, data.name);
    if (data.localName && data.localName !== data.name && !aliases.includes(data.localName)) {
      aliases.push(data.localName);
    }
    entries.push({ name: data.name, url, type, context, ...(aliases.length ? { aliases } : {}) });
  }

  for (const { data } of parks) {
    add(data, `/parks/${data.slug}`, "Park", getParkLocationLabel(data));
  }
  for (const { data } of attractions) {
    const park = parkById.get(data.parkId);
    if (park)
      add(
        data,
        `/parks/${park.slug}/${data.slug}`,
        "Attraction",
        `${park.name} · ${getParkLocationLabel(park)}`,
      );
  }
  for (const { data } of shows) {
    const park = parkById.get(data.parkId);
    if (park)
      add(
        data,
        `/parks/${park.slug}/shows/${data.slug}`,
        "Show",
        `${park.name} · ${getParkLocationLabel(park)}`,
      );
  }
  for (const { data } of events) {
    const participatingParks = data.parkIds.flatMap((id) => {
      const park = parkById.get(id);
      return park ? [park.name] : [];
    });
    if (participatingParks.length)
      add(data, `/events/${data.slug}`, "Event", participatingParks.join(" · "));
  }
  for (const { data } of organizations) {
    add(
      data,
      `/organizations/${data.slug}`,
      "Organization",
      data.countryCode ? getCountryName(data.countryCode) : "",
    );
  }
  for (const { data } of rideModels) {
    add(
      data,
      `/ride-models/${data.slug}`,
      "Ride model",
      organizationById.get(data.manufacturerId)?.name ?? "",
    );
  }

  return new Response(JSON.stringify(entries), { headers: { "Content-Type": "application/json" } });
};
