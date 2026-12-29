import { attractionInstallations, ridePage } from "../lib/attraction-installations";
import type { APIRoute } from "astro";
import type { HistoryEvent } from "../content/schemas";
import { historicalNames } from "../lib/history-display";
import { getEventPages, getPublishedCollection, rideModelPath } from "../lib/data";
import { getParkLocationLabel } from "../lib/entity-display";
import { getCountryName } from "../lib/countries";
import { buildSearchIndex, type SearchEntry } from "../lib/search";

export const prerender = true;

export const GET: APIRoute = async () => {
  const [parks, attractions, shows, organizations, rideModels, eventPages] = await Promise.all([
    getPublishedCollection("parks"),
    getPublishedCollection("attractions"),
    getPublishedCollection("shows"),
    getPublishedCollection("organizations"),
    getPublishedCollection("rideModels"),
    getEventPages(),
  ]);
  const parkById = new Map(parks.map(({ data }) => [data.id, data]));
  const organizationById = new Map(organizations.map(({ data }) => [data.id, data]));
  const entries: SearchEntry[] = [];

  function add(
    data: { name: string; localName?: string; modelCode?: string; history: HistoryEvent[]; overlays?: { name: string }[] },
    url: string,
    type: string,
    context: string,
  ) {
    const aliases = historicalNames(data.history, data.name);
    for (const overlay of data.overlays ?? []) {
      if (!aliases.includes(overlay.name) && overlay.name !== data.name) aliases.push(overlay.name);
    }
    for (const alias of [data.localName, data.modelCode]) {
      if (alias && alias !== data.name && !aliases.includes(alias)) aliases.push(alias);
    }
    entries.push({ name: data.name, url, type, context, ...(aliases.length ? { aliases } : {}) });
  }

  for (const { data } of parks) {
    add(data, `/parks/${data.slug}`, "Park", getParkLocationLabel(data));
  }
  for (const { data } of attractions) {
    const page = ridePage(data);
    const hosts: string[] = [];
    for (const installation of attractionInstallations(data)) {
      const park = parkById.get(installation.parkId);
      if (!park) continue;
      hosts.push(park.name);
      add(installation, `/parks/${park.slug}/${installation.slug}`, "Attraction", `${park.name} · ${getParkLocationLabel(park)}`);
    }
    if (page) {
      add({ ...data, name: page.name, localName: data.name }, page.href,
        data.standaloneAddress ? "Attraction" : page.kind,
        data.standaloneAddress ? getParkLocationLabel({ address: data.standaloneAddress }) : hosts.join(" · "));
    }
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
  for (const { event, parks: participants, href } of eventPages) {
    add(event.data, href, "Event", participants.map(({ data }) => data.name).join(" · "));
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
    const manufacturer = organizationById.get(data.manufacturerId);
    if (manufacturer) add(data, rideModelPath(manufacturer.slug, data.slug), "Ride model", manufacturer.name);
  }

  return new Response(JSON.stringify(buildSearchIndex(entries)), { headers: { "Content-Type": "application/json" } });
};
