import { z } from "zod";
import type { Recipe } from "./schema";
import { SITE_URL } from "./site-config";

export function toIso8601Duration(mins: number): string | undefined {
  if (mins <= 0) return undefined;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}`;
}

function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function ingredientLine(item: Recipe["ingredients"][number]["items"][number]): string {
  const parts: string[] = [];
  if (item.qty !== undefined) parts.push(`${item.qty}`);
  if (item.unit) parts.push(item.unit);
  parts.push(item.item);
  const base = parts.join(" ");
  return item.note ? `${base} (${item.note})` : base;
}

const howToStepSchema = z.object({
  "@type": z.literal("HowToStep"),
  text: z.string(),
});

const howToSectionSchema = z.object({
  "@type": z.literal("HowToSection"),
  name: z.string(),
  itemListElement: z.array(howToStepSchema),
});

const videoObjectSchema = z.object({
  "@type": z.literal("VideoObject"),
  name: z.string(),
  description: z.string(),
  thumbnailUrl: z.array(z.string()),
  uploadDate: z.string(),
  embedUrl: z.string(),
});

export const recipeJsonLdSchema = z.object({
  "@context": z.literal("https://schema.org"),
  "@type": z.literal("Recipe"),
  name: z.string(),
  image: z.array(z.string()),
  author: z.object({ "@type": z.literal("Person"), name: z.string() }),
  datePublished: z.string(),
  prepTime: z.string().optional(),
  cookTime: z.string().optional(),
  totalTime: z.string().optional(),
  recipeYield: z.string(),
  recipeCategory: z.string(),
  recipeCuisine: z.string(),
  recipeIngredient: z.array(z.string()),
  recipeInstructions: z.array(z.union([howToStepSchema, howToSectionSchema])),
  video: videoObjectSchema.optional(),
});

export type RecipeJsonLd = z.infer<typeof recipeJsonLdSchema>;

/** §10: builds and validates the Recipe JSON-LD for a single recipe page. */
export function buildRecipeJsonLd(recipe: Recipe): RecipeJsonLd {
  const hasAnySection = recipe.method.some((g) => g.section);

  const recipeInstructions = hasAnySection
    ? recipe.method.map((group) => ({
        "@type": "HowToSection" as const,
        name: group.section ?? recipe.title,
        itemListElement: group.steps.map((step) => ({
          "@type": "HowToStep" as const,
          text: step.text,
        })),
      }))
    : recipe.method.flatMap((group) =>
        group.steps.map((step) => ({ "@type": "HowToStep" as const, text: step.text }))
      );

  const jsonLd: RecipeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    image: [absoluteUrl(recipe.hero_image)],
    author: { "@type": "Person", name: "Yuri" },
    datePublished: recipe.published,
    prepTime: toIso8601Duration(recipe.prep_time_mins),
    cookTime: toIso8601Duration(recipe.cook_time_mins),
    totalTime: toIso8601Duration(recipe.prep_time_mins + recipe.cook_time_mins),
    recipeYield: `${recipe.servings.count}`,
    recipeCategory: recipe.category,
    recipeCuisine: recipe.place.country,
    recipeIngredient: recipe.ingredients.flatMap((group) => group.items.map(ingredientLine)),
    recipeInstructions,
    video: recipe.instagram_reel
      ? {
          "@type": "VideoObject",
          name: recipe.title,
          description: recipe.excerpt,
          thumbnailUrl: [absoluteUrl(recipe.hero_image)],
          uploadDate: recipe.published,
          embedUrl: `${recipe.instagram_reel}embed`,
        }
      : undefined,
  };

  return recipeJsonLdSchema.parse(jsonLd);
}
