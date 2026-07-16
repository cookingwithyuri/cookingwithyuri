"use client";

import { Button } from "@/components/Button";
import { useRecipeState } from "./RecipeContext";

export function CookModeButton() {
  const { openCookMode } = useRecipeState();
  return <Button onClick={openCookMode}>Cook mode</Button>;
}

/** §7.0 mobile: floating pill, always thumb-reachable, bottom-right. */
export function FloatingCookModeButton() {
  const { openCookMode, cookModeOpen } = useRecipeState();
  if (cookModeOpen) return null;

  return (
    <button
      type="button"
      onClick={openCookMode}
      className="fixed bottom-6 right-5 z-30 rounded-full bg-espresso px-5 py-3.5 text-body font-medium text-flour shadow-lg lg:hidden"
    >
      Cook mode
    </button>
  );
}
