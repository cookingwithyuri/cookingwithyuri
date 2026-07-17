"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { useRecipeState } from "./RecipeContext";
import { TimerChip } from "./TimerChip";
import { formatScaledQty } from "@/lib/scale";
import { usePrefersReducedMotion } from "@/lib/motion";
import type { Ingredient } from "@/lib/schema";

const INSTAGRAM_PROFILE = "https://www.instagram.com/cookingwithyuri/";

type FlatStep = {
  text: string;
  timerMins?: number;
  section?: string;
  groupIndex: number;
  stepIndex: number;
};

function findMatchingIngredients(
  stepText: string,
  ingredients: { groupIndex: number; itemIndex: number; ingredient: Ingredient }[]
) {
  const lower = stepText.toLowerCase();
  return ingredients.filter(({ ingredient }) => {
    const words = ingredient.item
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);
    return words.some((w) => lower.includes(w));
  });
}

export function CookMode() {
  const { recipe, cookModeOpen, closeCookMode, cookStepIndex, setCookStepIndex, factor } =
    useRecipeState();
  const reducedMotion = usePrefersReducedMotion();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const touchStartX = useRef<number | null>(null);

  const flatSteps: FlatStep[] = useMemo(
    () =>
      recipe.method.flatMap((group, groupIndex) =>
        group.steps.map((step, stepIndex) => ({
          text: step.text,
          timerMins: step.timer_mins,
          section: group.section,
          groupIndex,
          stepIndex,
        }))
      ),
    [recipe.method]
  );

  const allIngredients = useMemo(
    () =>
      recipe.ingredients.flatMap((group, groupIndex) =>
        group.items.map((ingredient, itemIndex) => ({ groupIndex, itemIndex, ingredient }))
      ),
    [recipe.ingredients]
  );

  const total = flatSteps.length;
  const isDone = cookStepIndex >= total;
  const current = !isDone ? flatSteps[cookStepIndex] : null;
  const matches = current ? findMatchingIngredients(current.text, allIngredients) : [];

  // Route-state behavior: pushes a history entry on open so back closes cook mode.
  useEffect(() => {
    if (!cookModeOpen) return;

    window.history.pushState({ cookMode: true }, "");
    const onPopState = () => closeCookMode();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCookMode();
      if (e.key === "ArrowRight") setCookStepIndex(Math.min(total, cookStepIndex + 1));
      if (e.key === "ArrowLeft") setCookStepIndex(Math.max(0, cookStepIndex - 1));
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("keydown", onKeyDown);

    if ("wakeLock" in navigator) {
      navigator.wakeLock
        .request("screen")
        .then((lock) => {
          wakeLockRef.current = lock;
        })
        .catch(() => {
          // feature-detected but denied/unsupported in this context — ignore
        });
    }

    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("keydown", onKeyDown);
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cookModeOpen]);

  if (!cookModeOpen) return null;

  const goNext = () => setCookStepIndex(Math.min(total, cookStepIndex + 1));
  const goBack = () => {
    if (cookStepIndex === 0) {
      closeCookMode();
    } else {
      setCookStepIndex(cookStepIndex - 1);
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 60) {
      if (delta < 0) goNext();
      else goBack();
    }
    touchStartX.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col bg-flour"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex items-center justify-between px-5 py-4">
        <button
          type="button"
          onClick={closeCookMode}
          aria-label="Close cook mode"
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink"
        >
          ✕
        </button>
        {!isDone && (
          <span className="font-display tabular-nums text-body text-stone">
            {cookStepIndex + 1} of {total}
          </span>
        )}
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          className="text-caption font-medium text-terracotta-deep"
        >
          All ingredients
        </button>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-linen px-5"
          >
            <ul className="flex flex-col gap-2 py-4">
              {allIngredients.map(({ groupIndex, itemIndex, ingredient }) => (
                <li key={`${groupIndex}-${itemIndex}`} className="text-body text-slate">
                  {ingredient.qty !== undefined && (
                    <span className="font-display tabular-nums">
                      {formatScaledQty(ingredient.qty, factor)}{" "}
                    </span>
                  )}
                  {ingredient.unit && <span>{ingredient.unit} </span>}
                  {ingredient.item}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-1 flex-col justify-center px-6 py-6">
        <AnimatePresence mode="wait">
          {isDone ? (
            <motion.div
              key="done"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto flex max-w-sm flex-col items-center gap-5 text-center"
            >
              <div className="relative h-48 w-48 overflow-hidden rounded-card">
                <Image
                  src={recipe.hero_image}
                  alt={recipe.hero_alt}
                  fill
                  sizes="192px"
                  className="object-cover"
                />
              </div>
              <h2 className="font-display text-display">Cooked it!</h2>
              <p className="text-body text-slate">{recipe.title} — No. {String(recipe.number).padStart(2, "0")}</p>
              <a
                href={INSTAGRAM_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-full bg-espresso px-6 py-3 text-body font-medium text-flour"
              >
                Share your result
              </a>
              <button
                type="button"
                onClick={closeCookMode}
                className="w-full rounded-full border border-terracotta px-6 py-3 text-body font-medium text-terracotta-deep"
              >
                Back to recipe
              </button>
            </motion.div>
          ) : (
            current && (
              <motion.div
                key={cookStepIndex}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reducedMotion ? 0.15 : 0.25 }}
                className="mx-auto flex max-w-xl flex-col gap-5"
              >
                {current.section && (
                  <p className="text-caption font-medium uppercase tracking-wide text-stone">
                    {current.section}
                  </p>
                )}
                <p className="font-display text-[22px] leading-snug text-ink sm:text-display">
                  {current.text}
                </p>
                {current.timerMins && (
                  <div>
                    <TimerChip
                      label={`${recipe.slug}-${current.groupIndex}-${current.stepIndex}`}
                      durationMins={current.timerMins}
                    />
                  </div>
                )}
                {matches.length > 0 && (
                  <ul className="flex flex-col gap-1 rounded-card bg-flour-deep p-4">
                    {matches.map(({ groupIndex, itemIndex, ingredient }) => (
                      <li key={`${groupIndex}-${itemIndex}`} className="text-body text-slate">
                        {ingredient.qty !== undefined && (
                          <span className="font-display tabular-nums">
                            {formatScaledQty(ingredient.qty, factor)}{" "}
                          </span>
                        )}
                        {ingredient.unit && <span>{ingredient.unit} </span>}
                        {ingredient.item}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>

      {!isDone && (
        <div className="grid grid-cols-2 gap-3 px-6 pb-8">
          <button
            type="button"
            onClick={goBack}
            className="rounded-full border border-linen py-4 text-body font-medium text-ink min-h-11"
          >
            Back
          </button>
          <button
            type="button"
            onClick={goNext}
            className="rounded-full bg-espresso py-4 text-body font-medium text-flour min-h-11"
          >
            {cookStepIndex === total - 1 ? "Finish" : "Next"}
          </button>
        </div>
      )}
    </div>
  );
}
