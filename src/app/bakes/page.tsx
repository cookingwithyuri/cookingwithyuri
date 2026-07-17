import type { Metadata } from "next";
import { getAllRecipes } from "@/lib/recipes";
import { RecipesIndex } from "@/components/recipes-index/RecipesIndex";
import { NewsletterBand } from "@/components/NewsletterBand";

export const metadata: Metadata = {
  title: "Bakes",
  description: "Bread, dough and patience.",
  alternates: { canonical: "/bakes" },
};

export default function BakesPage() {
  const recipes = getAllRecipes();
  const bakes = recipes.filter((r) => r.category === "Bakes");

  if (bakes.length === 0) {
    // §7.4: zero bakes at launch — tasteful coming-soon + newsletter capture.
    // NOTE: the brief calls for a shokupan reel thumbnail here; no such
    // reel/asset exists in the seed content, so this uses an on-brand
    // placeholder instead of inventing one — swap in the real thumbnail
    // once that recipe is published.
    return (
      <div className="mx-auto max-w-content px-5 py-16 text-center lg:px-8">
        <h1 className="font-display text-display-xl text-ink">Bakes</h1>
        <p className="mt-2 text-body text-slate">Bread, dough and patience.</p>
        <div className="mx-auto mt-10 flex aspect-video max-w-lg flex-col items-center justify-center gap-3 rounded-card border border-linen bg-flour-deep">
          <p className="font-display text-h2 text-espresso">Coming soon</p>
          <p className="text-body text-slate">The first bake is proving.</p>
        </div>
        <div className="mx-auto mt-10 max-w-lg">
          <NewsletterBand />
        </div>
      </div>
    );
  }

  return (
    <RecipesIndex
      recipes={recipes}
      heading="Bakes"
      intro="Bread, dough and patience."
      lockedCourse="Bakes"
    />
  );
}
