import type { Category, Recipe } from "./schema";

export type SortMode = "newest" | "quickest";

function totalTime(recipe: Recipe): number {
  return recipe.prep_time_mins + recipe.cook_time_mins;
}

/** Parses "20 minutes" / "30 min" / "45" style queries into a minutes ceiling. */
function parseDurationQuery(query: string): number | null {
  const match = query.trim().match(/^(\d+)\s*(min|mins|minute|minutes)?$/i);
  if (!match) return null;
  return parseInt(match[1], 10);
}

function matchesText(recipe: Recipe, query: string): boolean {
  const q = query.toLowerCase();
  const place = recipe.place.city ? `${recipe.place.city} ${recipe.place.country}` : recipe.place.country;
  return (
    recipe.title.toLowerCase().includes(q) ||
    recipe.tags.some((tag) => tag.toLowerCase().includes(q)) ||
    place.toLowerCase().includes(q)
  );
}

export function filterRecipes(
  recipes: Recipe[],
  {
    query,
    course,
    place,
  }: { query: string; course: Category | "All"; place: string | "All" }
): Recipe[] {
  const durationCeiling = query ? parseDurationQuery(query) : null;

  return recipes.filter((recipe) => {
    if (course !== "All" && recipe.category !== course) return false;
    if (place !== "All" && recipe.place.country !== place) return false;

    if (query) {
      if (durationCeiling !== null) {
        const total = totalTime(recipe);
        if (total <= 0 || total > durationCeiling) return false;
      } else if (!matchesText(recipe, query)) {
        return false;
      }
    }

    return true;
  });
}

export function sortRecipes(recipes: Recipe[], mode: SortMode): Recipe[] {
  const copy = [...recipes];
  if (mode === "quickest") {
    return copy.sort((a, b) => {
      const ta = totalTime(a) || Infinity;
      const tb = totalTime(b) || Infinity;
      return ta - tb;
    });
  }
  return copy.sort((a, b) => b.number - a.number); // newest first
}

export function placeCounts(recipes: Recipe[]): { country: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const recipe of recipes) {
    counts.set(recipe.place.country, (counts.get(recipe.place.country) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => a.country.localeCompare(b.country));
}
