import { getAllRecipes } from "@/lib/recipes";

// TEMPORARY: bare list to verify the content pipeline (step 1 of the build).
// Replaced by the real homepage (§7.1) in a later step.
export default function Home() {
  const recipes = getAllRecipes();

  return (
    <main style={{ padding: 32, fontFamily: "monospace" }}>
      <h1>Content pipeline check — {recipes.length} recipes imported</h1>
      <ul>
        {recipes.map((recipe) => (
          <li key={recipe.slug} style={{ marginBottom: 24 }}>
            <strong>
              No. {String(recipe.number).padStart(2, "0")} — {recipe.title}
            </strong>
            <br />
            {recipe.place.city ? `${recipe.place.city}, ` : ""}
            {recipe.place.country} · {recipe.category} ·{" "}
            {recipe.servings.unit === "makes" ? "makes" : "serves"} {recipe.servings.count} ·{" "}
            {recipe.prep_time_mins + recipe.cook_time_mins} min total
            <br />
            <em>{recipe.tags.join(", ")}</em>
            <br />
            published {recipe.published.slice(0, 10)} · featured: {String(recipe.featured)}
            <br />
            ingredients: {recipe.ingredients.reduce((n, g) => n + g.items.length, 0)} items across{" "}
            {recipe.ingredients.length} group(s) · method:{" "}
            {recipe.method.reduce((n, g) => n + g.steps.length, 0)} steps
            <br />
            hero: {recipe.hero_image}
          </li>
        ))}
      </ul>
    </main>
  );
}
