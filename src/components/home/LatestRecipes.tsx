import type { Recipe } from "@/lib/schema";
import { RecipeCard } from "@/components/RecipeCard";
import { Reveal } from "@/components/Reveal";

export function LatestRecipes({ recipes }: { recipes: Recipe[] }) {
  return (
    <section className="mx-auto max-w-content px-5 py-16 lg:px-8 lg:py-24">
      <h2 className="font-display text-h2">Latest recipes</h2>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe, i) => (
          <Reveal key={recipe.slug} index={i}>
            <RecipeCard recipe={recipe} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
