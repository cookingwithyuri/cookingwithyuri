"use client";

import type { Recipe } from "@/lib/schema";
import { useRecipeState } from "./RecipeContext";
import { IngredientsPanel } from "./IngredientsPanel";
import { MethodSteps } from "./MethodSteps";

/** §7.0 mobile: sticky ingredients panel becomes a two-tab switcher. */
export function MobileTabs({ recipe }: { recipe: Recipe }) {
  const { mobileTab, setMobileTab } = useRecipeState();

  return (
    <div className="lg:hidden">
      <div className="mb-4 flex rounded-full border border-linen bg-white p-1">
        {(["ingredients", "method"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setMobileTab(tab)}
            className={`flex-1 rounded-full py-2.5 text-body font-medium capitalize min-h-11 ${
              mobileTab === tab ? "bg-espresso text-flour" : "text-ink"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {mobileTab === "ingredients" ? <IngredientsPanel /> : <MethodSteps recipe={recipe} />}
    </div>
  );
}
