export function anniversaryPath(now: Date, utcOffsetMinutes = -now.getTimezoneOffset()) {
  const localDate = new Date(now.getTime() + utcOffsetMinutes * 60_000).toISOString().slice(0, 10);
  return `/anniversary/${localDate}`;
}
