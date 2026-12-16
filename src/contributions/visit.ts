import { displayUnits, measurementText } from "../lib/units";
import { distanceKm } from "../lib/distance";
import type { FieldPark } from "../studio/field-catalog";
import { loadCatalog, type ContributionCatalog } from "./catalog";
import { locate } from "./pins";

export function setupVisit(parkId: string | null) {
  const batch = new URLSearchParams(location.search).get("batch");
  const button = document.querySelector<HTMLButtonElement>("#at-park")!;
  const visit = document.getElementById("visit")!;
  const status = document.getElementById("visit-status")!;
  const label = document.getElementById("visit-label")!;
  const filter = document.querySelector<HTMLInputElement>("#visit-filter")!;
  const list = document.getElementById("visit-list")!;
  const reset = document.getElementById("change-park")!;
  let catalog: ContributionCatalog | undefined;
  let park: FieldPark | undefined;
  let nearby: FieldPark[] = [];
  const distances = new Map<string, number>();
  let hint = "";
  const distanceLabel = (km: number) => measurementText(km, "km", displayUnits());

  function choose(selected?: FieldPark) {
    park = selected;
    reset.hidden = !park;
    label.textContent = park ? "Find a ride or attraction" : "Find a park";
    filter.value = "";
    render();
  }

  function render() {
    if (!catalog) return;
    list.replaceChildren();
    const search = filter.value.trim().toLowerCase();
    const matches = (name: string) => name.toLowerCase().includes(search);
    status.textContent = park?.name ?? (hint || `No park within ${distanceLabel(25)}. Search by name.`);
    function add(name: string, action: string | (() => void), detail?: string) {
      const row = document.createElement("li");
      const item =
        typeof action === "string" ? document.createElement("a") : document.createElement("button");
      if (item instanceof HTMLAnchorElement) {
        item.href = String(action);
        if (batch && park?.id === parkId) item.href += "&batch=" + encodeURIComponent(batch);
      } else if (typeof action === "function") item.onclick = action;
      item.className =
        "flex w-full items-center justify-between gap-3 py-3 text-left font-semibold text-sky-300";
      item.textContent = name;
      if (detail) {
        const small = document.createElement("span");
        small.className = "shrink-0 text-sm font-normal text-slate-300";
        small.textContent = detail;
        item.append(small);
      }
      row.append(item);
      list.append(row);
    }
    if (park) {
      if (!search) add("Add park photos", "/contribute?visit&parks=" + encodeURIComponent(park.id));
      for (const ride of catalog.attractions
        .filter((item) => item.parkId === park!.id && !item.draft && matches(item.name))
        .sort((a, b) => a.name.localeCompare(b.name))) {
        add(
          ride.name,
          "/contribute?visit&attractions=" + encodeURIComponent(ride.id),
          ride.status === "closed" ? "Closed" : undefined,
        );
      }
    } else {
      const parks = search
        ? catalog.parks.filter((p) => !p.draft && matches(p.name)).slice(0, 30)
        : nearby;
      for (const p of parks) {
        const distance = distances.get(p.id);
        add(
          p.name,
          () => choose(p),
          distance === undefined ? p.countryCode : distanceLabel(distance),
        );
      }
    }
    if (search && !list.childElementCount) list.textContent = "No matches. Try another name.";
    list.scrollTop = 0;
  }
  async function start(id?: string) {
    button.disabled = filter.disabled = true;
    visit.hidden = false;
    reset.hidden = true;
    list.replaceChildren();
    status.textContent = id ? "Loading park…" : "Finding nearby parks…";
    try {
      const [data, coords] = await Promise.all([
        catalog ?? loadCatalog(),
        id ? undefined : locate().catch(() => undefined),
      ]);
      catalog = data;
      if (coords) {
        const position = { lat: coords.latitude, lng: coords.longitude };
        distances.clear();
        nearby = data.parks
          .filter((p) => {
            if (p.draft || !p.geo) return false;
            const d = distanceKm(position, p.geo);
            if (d > 25) return false;
            distances.set(p.id, d);
            return true;
          })
          .sort((a, b) => distances.get(a.id)! - distances.get(b.id)!)
          .slice(0, 5);
      }
      hint =
        !coords && !id
          ? "Location unavailable. Search by park name."
          : nearby.length
            ? "Nearby parks"
            : id
              ? "Search by park name."
              : "";
      choose(data.parks.find((p) => !p.draft && p.id === id));
    } catch {
      status.textContent = "Could not load parks. Tap the button to retry.";
    } finally {
      button.disabled = false;
      filter.disabled = !catalog;
    }
  }
  reset.onclick = () => choose();
  filter.oninput = render;
  document.addEventListener("unitschange", () => { if (!visit.hidden && !park) render(); });
  button.onclick = () => void start();
  if (parkId) void start(parkId);
}
