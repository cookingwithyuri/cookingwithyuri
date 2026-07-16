"use client";

import { useState } from "react";
import { SHOP_THIS_RECIPE_ENABLED } from "@/lib/flags";

/** §9 phase 2 CTA slot. Hidden by SHOP_THIS_RECIPE_ENABLED; renders a stub
 * modal when the flag is flipped, ahead of the real supermarket-basket integration. */
export function ShopThisRecipeStub() {
  const [open, setOpen] = useState(false);

  if (!SHOP_THIS_RECIPE_ENABLED) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-full border border-terracotta px-6 py-3 text-body font-medium text-terracotta-deep"
      >
        Shop this recipe
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-sm rounded-card bg-white p-6">
            <p className="font-display text-h3">Coming soon</p>
            <p className="mt-2 text-body text-slate">
              Supermarket handoff (Tesco, Sainsbury&apos;s, Ocado, Asda, Waitrose) is on the way.
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-4 rounded-full bg-espresso px-5 py-2 text-body text-flour"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
