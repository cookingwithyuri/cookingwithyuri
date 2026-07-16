/**
 * One-time seed import: splits the legacy recipes.json export into
 * /content/recipes/<slug>.json (per §4 schema) and downloads hero images
 * into /public/images/recipes/<slug>/hero.jpg.
 *
 * Run with: npm run import:seed
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { recipeSchema, type Recipe, type Ingredient } from "../src/lib/schema";
import { parseIngredientLine } from "../src/lib/ingredient-parser";

const ROOT = join(__dirname, "..");
const SEED_PATH = join(ROOT, "recipes.json");
const CONTENT_DIR = join(ROOT, "content", "recipes");
const IMAGES_DIR = join(ROOT, "public", "images", "recipes");

type SeedIngredientGroup = { section?: string; items: string[] };
type SeedMethodGroup = { section?: string; steps: string[] };

type SeedRecipe = {
  title: string;
  slug: string;
  category: string;
  tags: string[];
  excerpt: string;
  prep_time_mins: number;
  cook_time_mins: number;
  servings: number;
  hero_image?: string;
  hero_image_external?: string;
  instagram_reel: string | null;
  ingredients?: string[];
  ingredient_sections?: SeedIngredientGroup[];
  method?: string[];
  method_sections?: SeedMethodGroup[];
  notes: string | null;
  content_flag?: string;
};

type SeedFile = {
  image_base: string;
  recipes: SeedRecipe[];
};

// Decisions documented in the kickoff conversation (see chat / commit message):
// - place.country inferred from tags; place.city only set where the recipe's
//   own excerpt names one (avoids inventing place detail not in the source).
// - Kind Bars has no place data in the source; owner confirmed London, UK.
// - number/published are derived from the Supabase upload-epoch prefix in
//   each hero_image filename (real relative-order signal), which is the
//   REVERSE of the order recipes.json lists them in. published dates are
//   placeholders spaced weekly (owner's stated cadence), ending on the most
//   recent Sunday on/before today, and should be replaced with real dates.
const OVERRIDES: Record<
  string,
  {
    place: Recipe["place"];
    servingsUnit: "serves" | "makes";
    heroAlt: string;
    featured: boolean;
  }
> = {
  "mussels-buzara": {
    place: { country: "Croatia" },
    servingsUnit: "serves",
    heroAlt: "A pan of mussels buzara in a garlicky white wine and parsley broth",
    featured: true,
  },
  "pad-kra-pao": {
    place: { city: "Bangkok", country: "Thailand" },
    servingsUnit: "serves",
    heroAlt: "Pad kra pao with crispy fried egg served over jasmine rice",
    featured: false,
  },
  "bao-buns-with-char-siu-pork": {
    place: { country: "China" },
    servingsUnit: "makes",
    heroAlt: "Steamed bao buns filled with sticky glazed char siu pork",
    featured: false,
  },
  brigadeiro: {
    place: { country: "Brazil" },
    servingsUnit: "makes",
    heroAlt: "Brigadeiro truffles rolled in chocolate sprinkles",
    featured: false,
  },
  "cottage-pie": {
    place: { country: "United Kingdom" },
    servingsUnit: "serves",
    heroAlt: "Cottage pie with a golden, crisped mashed potato topping",
    featured: false,
  },
  "sticky-toffee-pudding": {
    place: { country: "United Kingdom" },
    servingsUnit: "serves",
    heroAlt: "Sticky toffee pudding soaked in warm toffee sauce",
    featured: false,
  },
  "kind-bars": {
    place: { city: "London", country: "United Kingdom" },
    servingsUnit: "makes",
    heroAlt: "Homemade Kind-style bars with toasted nuts and a chocolate drizzle",
    featured: false,
  },
};

// Ascending published order (oldest -> newest), derived from the Supabase
// upload-epoch filename prefixes. See OVERRIDES comment above.
const PUBLISH_ORDER = [
  "kind-bars",
  "sticky-toffee-pudding",
  "cottage-pie",
  "brigadeiro",
  "bao-buns-with-char-siu-pork",
  "pad-kra-pao",
  "mussels-buzara",
];

const MOST_RECENT_SUNDAY = new Date("2026-07-12T09:00:00.000Z");

function publishedDateFor(slug: string): string {
  const index = PUBLISH_ORDER.indexOf(slug); // 0 = oldest
  const weeksAgo = PUBLISH_ORDER.length - 1 - index;
  const date = new Date(MOST_RECENT_SUNDAY);
  date.setUTCDate(date.getUTCDate() - weeksAgo * 7);
  return date.toISOString();
}

function numberFor(slug: string): number {
  return PUBLISH_ORDER.indexOf(slug) + 1;
}

function toIngredientGroups(seed: SeedRecipe): { section?: string; items: Ingredient[] }[] {
  if (seed.ingredient_sections) {
    return seed.ingredient_sections.map((group) => ({
      section: group.section,
      items: group.items.map(parseIngredientLine),
    }));
  }
  return [{ items: (seed.ingredients ?? []).map(parseIngredientLine) }];
}

function toMethodGroups(seed: SeedRecipe): { section?: string; steps: { text: string }[] }[] {
  if (seed.method_sections) {
    return seed.method_sections.map((group) => ({
      section: group.section,
      steps: group.steps.map((text) => ({ text })),
    }));
  }
  return [{ steps: (seed.method ?? []).map((text) => ({ text })) }];
}

async function downloadHeroImage(imageBase: string, heroImagePath: string, slug: string) {
  const url = `${imageBase}${heroImagePath}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to download hero image for ${slug}: ${url} -> ${res.status}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());

  const outDir = join(IMAGES_DIR, slug);
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "hero.jpg");

  // Resize to <=2400px wide, re-encode as jpeg. sharp strips metadata
  // (incl. EXIF GPS) by default unless .withMetadata() is called.
  await sharp(buffer)
    .rotate()
    .resize({ width: 2400, withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toFile(outPath);

  console.log(`  downloaded + processed hero for ${slug} <- ${url}`);
}

async function main() {
  const seed: SeedFile = JSON.parse(readFileSync(SEED_PATH, "utf-8"));
  mkdirSync(CONTENT_DIR, { recursive: true });

  const imported: string[] = [];
  const skipped: string[] = [];

  for (const seedRecipe of seed.recipes) {
    if (seedRecipe.content_flag) {
      skipped.push(`${seedRecipe.slug} (${seedRecipe.content_flag.split(" — ")[0]})`);
      continue;
    }
    const override = OVERRIDES[seedRecipe.slug];
    if (!override) {
      throw new Error(`No import override defined for seed recipe "${seedRecipe.slug}"`);
    }

    const recipe: Recipe = {
      title: seedRecipe.title,
      slug: seedRecipe.slug,
      number: numberFor(seedRecipe.slug),
      category: seedRecipe.category as Recipe["category"],
      place: override.place,
      tags: seedRecipe.tags,
      excerpt: seedRecipe.excerpt,
      prep_time_mins: seedRecipe.prep_time_mins,
      cook_time_mins: seedRecipe.cook_time_mins,
      servings: { count: seedRecipe.servings, unit: override.servingsUnit },
      hero_image: `/images/recipes/${seedRecipe.slug}/hero.jpg`,
      hero_alt: override.heroAlt,
      instagram_reel: seedRecipe.instagram_reel,
      ingredients: toIngredientGroups(seedRecipe),
      method: toMethodGroups(seedRecipe),
      notes: seedRecipe.notes,
      published: publishedDateFor(seedRecipe.slug),
      featured: override.featured,
    };

    const result = recipeSchema.safeParse(recipe);
    if (!result.success) {
      console.error(`Schema validation failed for ${seedRecipe.slug}:`, result.error.format());
      process.exitCode = 1;
      continue;
    }

    writeFileSync(
      join(CONTENT_DIR, `${seedRecipe.slug}.json`),
      JSON.stringify(result.data, null, 2) + "\n"
    );

    if (seedRecipe.hero_image) {
      await downloadHeroImage(seed.image_base, seedRecipe.hero_image, seedRecipe.slug);
    }

    imported.push(seedRecipe.slug);
  }

  console.log(`\nImported ${imported.length} recipes: ${imported.join(", ")}`);
  console.log(`Skipped ${skipped.length} flagged recipes: ${skipped.join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
