/** Deterministic string hash (djb2) used for per-slug visual variation, e.g. stamp rotation. */
export function hashString(input: string): number {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return Math.abs(hash);
}

/** Maps a slug deterministically onto [min, max]. */
export function hashToRange(slug: string, min: number, max: number): number {
  const normalized = (hashString(slug) % 1000) / 1000;
  return min + normalized * (max - min);
}
