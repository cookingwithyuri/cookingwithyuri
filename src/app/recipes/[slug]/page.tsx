import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllRecipes, getRecipeBySlug, getAdjacentRecipes } from "@/lib/recipes";
import { RecipeExperience } from "@/components/recipe/RecipeExperience";
import { buildRecipeJsonLd } from "@/lib/json-ld";
import { SITE_URL } from "@/lib/site-config";

export function generateStaticParams() {
  return getAllRecipes().map((recipe) => ({ slug: recipe.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);
  if (!recipe) return {};

  const url = `${SITE_URL}/recipes/${recipe.slug}`;

  return {
    title: recipe.title,
    description: recipe.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: recipe.title,
      description: recipe.excerpt,
      url,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: recipe.title,
      description: recipe.excerpt,
    },
  };
}

export default async function RecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);
  if (!recipe) notFound();

  const { prev, next } = getAdjacentRecipes(recipe.number);
  const jsonLd = buildRecipeJsonLd(recipe);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <RecipeExperience recipe={recipe} prev={prev} next={next} />
    </>
  );
}
