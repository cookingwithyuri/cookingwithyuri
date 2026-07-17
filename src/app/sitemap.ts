import type { MetadataRoute } from "next";
import { getAllRecipes } from "@/lib/recipes";
import { SITE_URL } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/recipes", "/bakes", "/about"].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
  }));

  const recipeRoutes = getAllRecipes().map((recipe) => ({
    url: `${SITE_URL}/recipes/${recipe.slug}`,
    lastModified: recipe.published,
  }));

  return [...staticRoutes, ...recipeRoutes];
}
