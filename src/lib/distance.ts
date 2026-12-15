type Coordinates = { lat: number; lng: number };
export function distanceKm(location: Coordinates, geo: Coordinates) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(radians(geo.lat - location.lat) / 2) ** 2 +
    Math.cos(radians(location.lat)) *
      Math.cos(radians(geo.lat)) *
      Math.sin(radians(geo.lng - location.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, a)));
}
