/** Validates every /content/recipes/*.json file against the zod schema
 * without a full Next.js build. Run with: npm run validate */
import { getAllRecipes } from "../src/lib/recipes";

try {
  const recipes = getAllRecipes();
  console.log(`✓ ${recipes.length} recipes valid.`);
  recipes.forEach((r) => console.log(`  No. ${String(r.number).padStart(2, "0")} — ${r.title}`));
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
