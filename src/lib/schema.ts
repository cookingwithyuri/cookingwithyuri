import { z } from "zod";

export const categorySchema = z.enum([
  "Starters",
  "Mains",
  "Snacks",
  "Desserts",
  "Bakes",
]);
export type Category = z.infer<typeof categorySchema>;

export const placeSchema = z.object({
  city: z.string().optional(),
  country: z.string(),
  blurb: z.string().optional(),
});

export const ingredientSchema = z.object({
  qty: z.number().optional(),
  unit: z.string().optional(),
  item: z.string(),
  note: z.string().optional(),
});
export type Ingredient = z.infer<typeof ingredientSchema>;

export const ingredientGroupSchema = z.object({
  section: z.string().optional(),
  items: z.array(ingredientSchema),
});

export const stepSchema = z.object({
  text: z.string(),
  timer_mins: z.number().optional(),
});

export const methodGroupSchema = z.object({
  section: z.string().optional(),
  steps: z.array(stepSchema),
});

export const servingsSchema = z.object({
  count: z.number(),
  unit: z.enum(["serves", "makes"]),
});

export const recipeSchema = z.object({
  title: z.string(),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "slug must be kebab-case"),
  number: z.number().int().positive(),
  category: categorySchema,
  place: placeSchema,
  tags: z.array(z.string()),
  excerpt: z.string(),
  prep_time_mins: z.number().nonnegative(),
  cook_time_mins: z.number().nonnegative(),
  servings: servingsSchema,
  hero_image: z.string(),
  hero_alt: z.string(),
  instagram_reel: z.string().nullable(),
  ingredients: z.array(ingredientGroupSchema),
  method: z.array(methodGroupSchema),
  notes: z.string().nullable(),
  published: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
    message: "published must be a valid ISO date",
  }),
  featured: z.boolean(),
});

export type Recipe = z.infer<typeof recipeSchema>;
