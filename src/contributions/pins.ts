import { pinLabel, samePoint, type PinKey, type Point, type Suggestion } from "./model";
import type { Map as LocationMap, Marker } from "../lib/maplibre";

export interface DraftPin {
  from: Point | null;
  lat: string;
  lng: string;
}

export function editPin(
  key: PinKey,
  collection: Suggestion["collection"],
  draft: DraftPin,
  fallback: Point | undefined,
  changed: () => void,
) {
  const panel = document.getElementById(key) as HTMLDetailsElement;
  const find = <T extends HTMLElement = HTMLElement>(name: string) =>
    panel.querySelector<T>("[data-" + name + "]")!;
  const label = pinLabel(collection, key);
  find("label").textContent = label;
  const lat = find<HTMLInputElement>("lat");
  const lng = find<HTMLInputElement>("lng");
  const message = find("message");
  lat.value = draft.lat;
  lng.value = draft.lng;
  panel.hidden = false;
  let map: LocationMap | undefined;
  let marker: Marker | undefined;
  function point() {
    return lat.value && lng.value ? { lat: Number(lat.value), lng: Number(lng.value) } : undefined;
  }
  function refresh() {
    draft.lat = lat.value;
    draft.lng = lng.value;
    const p = point();
    const status = find("status");
    status.textContent = p ? p.lat + ", " + p.lng : draft.from ? "Mapped" : "Missing";
    const active = p ?? draft.from;
    if (active && map && lat.validity.valid && lng.validity.valid) {
      marker?.setLngLat([active.lng, active.lat]).addTo(map);
    } else marker?.remove();
  }
  refresh();
  if (draft.lat || draft.lng) panel.open = true;
  function setPin(p?: Point) {
    lat.value = p?.lat.toFixed(6) ?? "";
    lng.value = p?.lng.toFixed(6) ?? "";
    refresh();
    changed();
  }
  lat.oninput = lng.oninput = refresh;
  find("clear").onclick = () => {
    setPin();
    message.textContent = "";
  };
  find("gps").onclick = async () => {
    const button = find<HTMLButtonElement>("gps");
    button.disabled = true;
    message.textContent = "Finding your location…";
    panel.inert = true;
    try {
      const coords = await locate();
      if (panel.closest("form")?.hidden) return;
      setPin({ lat: coords.latitude, lng: coords.longitude });
      map?.jumpTo({ center: [coords.longitude, coords.latitude], zoom: 17 });
      message.textContent =
        "GPS accuracy ±" + Math.round(coords.accuracy) + " m. Check the pin before submitting.";
    } catch {
      message.textContent = "Location unavailable. Choose on the map or enter coordinates.";
    } finally {
      panel.inert = false;
      button.disabled = false;
    }
  };
  const container = find("map");
  find("map-button").onclick = async () => {
    container.hidden = false;
    find("map-button").hidden = true;
    try {
      const lib = await import("../lib/maplibre");
      const center = point() ?? draft.from ?? fallback;
      map = new lib.Map({
        container,
        style:
          import.meta.env.PUBLIC_MAP_STYLE_URL ?? "https://tiles.openfreemap.org/styles/liberty",
        center: center ? [center.lng, center.lat] : [0, 0],
        zoom: center ? 17 : 1,
      });
      marker = new lib.Marker({ draggable: true });
      marker.on("dragend", () => {
        if (marker) setPin(marker.getLngLat());
      });
      map.on("click", (event) => setPin(event.lngLat));
      refresh();
    } catch {
      container.hidden = true;
      message.textContent = "Map unavailable. You can still enter coordinates.";
    }
  };
  return () => {
    if (Boolean(lat.value) !== Boolean(lng.value))
      throw new Error("Enter both latitude and longitude for " + label.toLowerCase() + ".");
    const to = point();
    return to && !samePoint(draft.from, to) ? { from: draft.from, to } : undefined;
  };
}

export function locate() {
  return new Promise<GeolocationCoordinates>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(({ coords }) => resolve(coords), reject, {
      enableHighAccuracy: true,
      timeout: 12000,
    }),
  );
}
