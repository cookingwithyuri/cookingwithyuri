import { getAllRecipes } from "@/lib/recipes";
import { RecipeCard } from "@/components/RecipeCard";
import { Button } from "@/components/Button";

export default function NotFound() {
  const recipes = getAllRecipes().slice(0, 3);

  return (
    <div className="mx-auto max-w-content px-5 py-16 text-center lg:px-8 lg:py-24">
      <p className="font-display text-display-xl text-terracotta">404</p>
      <h1 className="mt-2 font-display text-h2">This page wandered off the map.</h1>
      <p className="mt-2 text-body text-slate">
        Nothing in the collection lives here — but here&apos;s what&apos;s cooking.
      </p>
      <div className="mt-6">
        <Button href="/recipes">Browse all recipes</Button>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.slug} recipe={recipe} />
        ))}
      </div>
    </div>
  );
}
