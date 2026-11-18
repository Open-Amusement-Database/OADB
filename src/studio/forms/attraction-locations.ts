import type { FieldDescriptor, FormValues } from "declarative-forms";
import type { Map as LocationMap, Marker } from "maplibre-gl";
import type { RepositoryEntry } from "../core/repository";

export const locationFields = [
  { name: "location", label: "Attraction", color: "#2563eb" },
  { name: "entranceLocation", label: "Entrance", color: "#15803d" },
  { name: "exitLocation", label: "Exit", color: "#c2410c" },
] as const;
type LocationField = (typeof locationFields)[number]["name"];
type Point = { lat: number; lng: number };

export function locationPoint(lat: unknown, lng: unknown): Point | undefined {
  const number = (value: unknown) =>
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : NaN;
  const point = { lat: number(lat), lng: number(lng) };
  return Number.isFinite(point.lat) &&
    Math.abs(point.lat) <= 90 &&
    Number.isFinite(point.lng) &&
    Math.abs(point.lng) <= 180
    ? point
    : undefined;
}

function pointFromForm(data: FormValues, name: LocationField) {
  return locationPoint(data[`${name}.lat`], data[`${name}.lng`]);
}

type MapElement = HTMLElement & {
  sync: (data: FormValues, resetSelection?: boolean) => void;
  dispose: () => void;
};

export function createLocationMap(
  initialData: FormValues,
  entries: RepositoryEntry[],
  onChange: (name: LocationField, point?: Point) => void,
): MapElement {
  // The element owns WebGL and observer cleanup when its host removes it.
  if (!customElements.get("oadb-location-map")) {
    customElements.define(
      "oadb-location-map",
      class extends HTMLElement {
        dispose?: () => void;
        disconnectedCallback() {
          this.dispose?.();
        }
      },
    );
  }
  const wrapper = document.createElement("oadb-location-map") as MapElement;
  const toolbar = document.createElement("div");
  toolbar.className = "location-map-toolbar";
  toolbar.setAttribute("role", "group");
  toolbar.setAttribute("aria-label", "Location to edit");
  const hint = document.createElement("p");
  const canvas = document.createElement("div");
  canvas.className = "location-map-canvas";
  canvas.setAttribute("role", "region");
  canvas.setAttribute("aria-label", "Attraction locations map");
  const status = document.createElement("p");
  status.className = "location-map-status";
  status.setAttribute("role", "status");
  status.textContent = "Loading map…";
  const views = document.createElement("div");
  views.className = "location-map-toolbar location-map-views";
  views.setAttribute("role", "group");
  views.setAttribute("aria-label", "Map view");
  wrapper.append(toolbar, hint, views, canvas, status);

  const mapStyle =
    import.meta.env.PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/liberty";
  const satelliteStyle = import.meta.env.PUBLIC_MAP_SATELLITE_STYLE_URL;
  let active: LocationField = "location";
  let data = initialData;
  let map: LocationMap | undefined;
  let destroyed = false;
  let starting = false;
  let lastParkId = data.parkId;
  const markers = new Map<LocationField, Marker>();
  const buttons = new Map<LocationField, HTMLButtonElement>();
  const parkPoint = () => {
    const geo = entries.find(
      (entry) => entry.collection === "parks" && entry.data.id === data.parkId,
    )?.data.geo as Partial<Point> | undefined;
    return locationPoint(geo?.lat, geo?.lng);
  };
  const center = (point: Point) => map?.jumpTo({ center: [point.lng, point.lat], zoom: 18 });
  function select(name: LocationField) {
    active = name;
    for (const [field, button] of buttons)
      button.setAttribute("aria-pressed", String(field === name));
    const label = locationFields.find((field) => field.name === name)!.label.toLowerCase();
    hint.textContent = `Click the map to place the ${label} location, or drag its marker.`;
    clear.textContent = `Clear ${label} location`;
    clear.disabled =
      !data[`${name}.lat`] &&
      data[`${name}.lat`] !== 0 &&
      !data[`${name}.lng`] &&
      data[`${name}.lng`] !== 0;
  }
  const button = (label: string, action: () => void) => {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "secondary";
    element.textContent = label;
    element.onclick = action;
    return element;
  };
  const writePoint = (name: LocationField, point?: Point) => {
    onChange(
      name,
      point
        ? {
            lat: Number(point.lat.toFixed(7)),
            lng: Number(point.lng.toFixed(7)),
          }
        : undefined,
    );
  };
  for (const field of locationFields) {
    const element = button(field.label, () => {
      select(field.name);
      const point = pointFromForm(data, field.name);
      if (point) center(point);
    });
    element.style.setProperty("--location-color", field.color);
    buttons.set(field.name, element);
    toolbar.append(element);
  }
  const clear = button("", () => writePoint(active));
  const park = button("Center on park", () => {
    const point = parkPoint();
    if (point) center(point);
  });
  toolbar.append(clear, park);

  if (satelliteStyle) {
    const styles = [
      ["Map", mapStyle],
      ["Satellite", satelliteStyle],
    ] as const;
    for (const [label, style] of styles) {
      const toggle = button(label, () => {
        if (!map || toggle.getAttribute("aria-pressed") === "true") return;
        for (const child of views.children)
          child.setAttribute("aria-pressed", String(child === toggle));
        status.textContent = "Loading map imagery…";
        map.setStyle(style);
      });
      toggle.setAttribute("aria-pressed", String(label === "Map"));
      toggle.disabled = true;
      views.append(toggle);
    }
  } else {
    views.hidden = true;
  }

  wrapper.sync = (values, resetSelection = false) => {
    data = values;
    if (resetSelection) active = "location";
    park.disabled = !parkPoint();
    select(active);
    for (const [name, marker] of markers) {
      const point = pointFromForm(data, name);
      if (point && map) marker.setLngLat([point.lng, point.lat]).addTo(map);
      else marker.remove();
    }
    if (lastParkId !== data.parkId) {
      lastParkId = data.parkId;
      const point = parkPoint();
      if (point) center(point);
    }
  };

  const resize = new ResizeObserver(() => map?.resize());
  resize.observe(canvas);
  const visibility = new IntersectionObserver(async (observations) => {
    if (!observations.some((entry) => entry.isIntersecting) || starting) return;
    starting = true;
    visibility.disconnect();
    try {
      const { Map: MapLibre, Marker, NavigationControl } = await import("../../lib/maplibre");
      if (destroyed) return;
      const initial =
        locationFields.map(({ name }) => pointFromForm(data, name)).find(Boolean) ?? parkPoint();
      map = new MapLibre({
        container: canvas,
        style: mapStyle,
        center: initial ? [initial.lng, initial.lat] : [0, 0],
        zoom: initial ? 18 : 1,
      });
      map.addControl(new NavigationControl({ showCompass: false }), "top-right");
      map.on("click", (event) =>
        writePoint(active, { lat: event.lngLat.lat, lng: event.lngLat.wrap().lng }),
      );
      map.on("style.load", () => {
        status.textContent = "";
        canvas.dataset.ready = "true";
      });
      map.on("error", () => {
        status.textContent = "Map imagery could not load.";
      });
      for (const field of locationFields) {
        const marker = new Marker({ color: field.color, draggable: true });
        marker.on("dragend", () => {
          const point = marker.getLngLat().wrap();
          select(field.name);
          writePoint(field.name, { lat: point.lat, lng: point.lng });
        });
        const element = marker.getElement();
        element.setAttribute("aria-label", `${field.label} location marker`);
        element.setAttribute("role", "button");
        element.tabIndex = 0;
        element.addEventListener("click", (event) => {
          event.stopPropagation();
          select(field.name);
        });
        element.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            select(field.name);
          }
        });
        markers.set(field.name, marker);
      }
      for (const child of views.children) (child as HTMLButtonElement).disabled = false;
      wrapper.sync(data);
    } catch {
      status.textContent = "The map could not be loaded.";
    }
  });
  visibility.observe(canvas);
  wrapper.dispose = () => {
    if (destroyed) return;
    destroyed = true;
    visibility.disconnect();
    resize.disconnect();
    for (const marker of markers.values()) marker.remove();
    map?.remove();
  };
  wrapper.sync(data);
  return wrapper;
}

export function attractionLocationsField(entries: RepositoryEntry[]): FieldDescriptor {
  return {
    name: "__locationsMap",
    kind: "custom",
    render(context) {
      const existing = context.element.firstElementChild as MapElement | null;
      if (existing) existing.sync(context.data);
      else
        context.element.append(
          createLocationMap(context.data, entries, (name, point) => {
            // Set the pair together before notifying validation and dirty-state tracking.
            context.form.field(`${name}.lat`)?.setValue(point?.lat ?? "");
            context.form.field(`${name}.lng`)?.setValue(point?.lng ?? "");
            void context.form.update();
          }),
        );
    },
  };
}
