import { getAllRecipes, getFeaturedRecipe } from "@/lib/recipes";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { LatestRecipes } from "@/components/home/LatestRecipes";
import { CollectionSoFar } from "@/components/home/CollectionSoFar";
import { FromTheReels } from "@/components/home/FromTheReels";
import { NewsletterBand } from "@/components/NewsletterBand";

export default function Home() {
  const recipes = getAllRecipes();
  const featured = getFeaturedRecipe();
  const withReels = recipes.filter((r) => r.instagram_reel && r.slug !== featured.slug);

  return (
    <main>
      <Hero featured={featured} reelRecipes={withReels.slice(0, 2)} />
      <Marquee recipes={recipes} />
      <LatestRecipes recipes={recipes.slice(0, 3)} />
      <CollectionSoFar recipes={recipes} />
      <FromTheReels recipes={withReels} />
      <div className="mx-auto max-w-content px-5 py-16 lg:px-8 lg:py-24">
        <NewsletterBand />
      </div>
    </main>
  );
}
