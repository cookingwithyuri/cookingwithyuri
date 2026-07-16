import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { recipeSchema, type Recipe } from "./schema";

const CONTENT_DIR = join(process.cwd(), "content", "recipes");

let cache: Recipe[] | null = null;

/** Loads and zod-validates every recipe in /content/recipes. Build fails on invalid content. */
export function getAllRecipes(): Recipe[] {
  if (cache) return cache;

  const files = readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".json"));
  const recipes = files.map((file) => {
    const raw = JSON.parse(readFileSync(join(CONTENT_DIR, file), "utf-8"));
    const result = recipeSchema.safeParse(raw);
    if (!result.success) {
      throw new Error(
        `Invalid recipe content in ${file}: ${JSON.stringify(result.error.format(), null, 2)}`
      );
    }
    return result.data;
  });

  const slugs = new Set<string>();
  const numbers = new Set<number>();
  for (const recipe of recipes) {
    if (slugs.has(recipe.slug)) throw new Error(`Duplicate recipe slug: ${recipe.slug}`);
    if (numbers.has(recipe.number)) throw new Error(`Duplicate recipe number: ${recipe.number}`);
    slugs.add(recipe.slug);
    numbers.add(recipe.number);
  }
  const featuredCount = recipes.filter((r) => r.featured).length;
  if (featuredCount !== 1) {
    throw new Error(`Expected exactly one featured recipe, found ${featuredCount}`);
  }

  cache = recipes.sort((a, b) => b.number - a.number); // newest first
  return cache;
}

export function getRecipeBySlug(slug: string): Recipe | undefined {
  return getAllRecipes().find((r) => r.slug === slug);
}

export function getFeaturedRecipe(): Recipe {
  const featured = getAllRecipes().find((r) => r.featured);
  if (!featured) throw new Error("No featured recipe set");
  return featured;
}

/** §7.3 "Next in the collection": prev/next by collection number. */
export function getAdjacentRecipes(number: number): { prev?: Recipe; next?: Recipe } {
  const all = getAllRecipes();
  return {
    prev: all.find((r) => r.number === number - 1),
    next: all.find((r) => r.number === number + 1),
  };
}
