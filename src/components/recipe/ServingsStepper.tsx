"use client";

import { useRecipeState } from "./RecipeContext";

export function ServingsStepper() {
  const { recipe, servingsCount, setServingsCount } = useRecipeState();

  const decrement = () => setServingsCount(Math.max(1, servingsCount - 1));
  const increment = () => setServingsCount(servingsCount + 1);

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-linen bg-white px-2 py-1">
      <button
        type="button"
        onClick={decrement}
        aria-label="Decrease servings"
        className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-flour-deep"
      >
        −
      </button>
      <span className="font-display text-h3 tabular-nums min-w-[3ch] text-center">
        {servingsCount}
      </span>
      <button
        type="button"
        onClick={increment}
        aria-label="Increase servings"
        className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-flour-deep"
      >
        +
      </button>
      <span className="pr-2 text-caption text-stone">
        {recipe.servings.unit === "makes" ? "makes" : "serves"}
      </span>
    </div>
  );
}
