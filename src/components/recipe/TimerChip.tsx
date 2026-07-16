"use client";

import { useRecipeState } from "./RecipeContext";

export function TimerChip({ label, durationMins }: { label: string; durationMins: number }) {
  const { timers, startTimer } = useRecipeState();
  const running = timers.some((t) => t.label === label);

  return (
    <button
      type="button"
      disabled={running}
      onClick={() => startTimer(label, durationMins)}
      className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-caption font-medium min-h-11 ${
        running
          ? "border-linen text-stone"
          : "border-terracotta text-terracotta-deep hover:bg-terracotta/5"
      }`}
    >
      {running ? "Timer running…" : `Start ${durationMins} min timer`}
    </button>
  );
}
