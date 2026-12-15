type HeroLink = { name: string; href: string };

export type HeroImage = {
  id: string;
  src: string;
  subject: HeroLink & { park?: HeroLink };
  description?: string;
  attribution: string;
  attributionUrl?: string;
  sourceUrl?: string;
  licenseName: string;
  licenseUrl: string;
};

/** A date-seeded shuffle gives every visitor the same five photos for each UTC day. */
export function selectDailyHeroImages(images: readonly HeroImage[], day: string): HeroImage[] {
  const shuffled = [...images].sort((a, b) => a.id.localeCompare(b.id, "en"));
  let seed = 2166136261;
  for (const character of day) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);

  // Mulberry32: deterministic randomness for presentation, not security.
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, 5);
}
