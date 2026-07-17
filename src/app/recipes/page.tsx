import type { Metadata } from "next";
import { getAllRecipes } from "@/lib/recipes";
import { RecipesIndex } from "@/components/recipes-index/RecipesIndex";

export const metadata: Metadata = {
  title: "All recipes",
  description: "Every recipe is a place — the full collection, searchable and filterable.",
  alternates: { canonical: "/recipes" },
};

export default function RecipesIndexPage() {
  const recipes = getAllRecipes();

  return <RecipesIndex recipes={recipes} heading="All recipes" />;
}
