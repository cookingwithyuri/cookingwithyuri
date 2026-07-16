"use client";

import { useState } from "react";
import { useRecipeState } from "./RecipeContext";
import { IngredientCheckbox } from "./IngredientCheckbox";
import { ServingsStepper } from "./ServingsStepper";
import { ShopThisRecipeStub } from "./ShopThisRecipeStub";
import { formatScaledQty } from "@/lib/scale";
import { buildShoppingListText } from "@/lib/shopping-list";

export function IngredientsPanel({ sticky = false }: { sticky?: boolean }) {
  const { recipe, factor, checkedKeys, toggleChecked } = useRecipeState();
  const [copyState, setCopyState] = useState<"idle" | "copied">("idle");

  const listText = () => buildShoppingListText(recipe, factor, checkedKeys);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(listText());
    setCopyState("copied");
    setTimeout(() => setCopyState("idle"), 2000);
  };

  const handleShare = async () => {
    const text = listText();
    if (navigator.share) {
      try {
        await navigator.share({ title: `${recipe.title} — shopping list`, text });
        return;
      } catch {
        // user cancelled or share failed — fall through to copy
      }
    }
    await handleCopy();
  };

  return (
    <div className={sticky ? "lg:sticky lg:top-8" : ""}>
      <div className="rounded-card border border-linen bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-h3">Ingredients</h2>
          <ServingsStepper />
        </div>

        <div className="flex flex-col gap-5">
          {recipe.ingredients.map((group, groupIndex) => (
            <div key={group.section ?? groupIndex}>
              {group.section && (
                <p className="mb-2 text-caption font-medium uppercase tracking-wide text-stone">
                  {group.section}
                </p>
              )}
              <ul className="flex flex-col gap-2.5">
                {group.items.map((item, itemIndex) => {
                  const key = `${groupIndex}-${itemIndex}`;
                  const checked = checkedKeys.has(key);
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => toggleChecked(key)}
                        className="flex w-full items-start gap-3 text-left min-h-11"
                      >
                        <span className="mt-0.5">
                          <IngredientCheckbox checked={checked} />
                        </span>
                        <span
                          className={`text-body transition-colors ${
                            checked ? "text-stone line-through" : "text-ink"
                          }`}
                        >
                          {item.qty !== undefined && (
                            <span className="font-display tabular-nums">
                              {formatScaledQty(item.qty, factor)}{" "}
                            </span>
                          )}
                          {item.unit && <span>{item.unit} </span>}
                          {item.item}
                          {item.note && <span className="text-stone"> ({item.note})</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-5 flex gap-3 border-t border-linen pt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 rounded-full border border-terracotta px-4 py-2.5 text-caption font-medium text-terracotta-deep min-h-11"
          >
            {copyState === "copied" ? "Copied" : "Copy shopping list"}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="flex-1 rounded-full border border-terracotta px-4 py-2.5 text-caption font-medium text-terracotta-deep min-h-11"
          >
            Share
          </button>
        </div>

        <div className="mt-3">
          <ShopThisRecipeStub />
        </div>
      </div>
    </div>
  );
}
