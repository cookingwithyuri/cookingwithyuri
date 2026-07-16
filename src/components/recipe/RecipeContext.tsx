"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Recipe } from "@/lib/schema";
import { scaleFactor } from "@/lib/scale";

export type Timer = {
  id: string;
  label: string;
  durationMins: number;
  endsAt: number;
};

type RecipeContextValue = {
  recipe: Recipe;
  servingsCount: number;
  setServingsCount: (n: number) => void;
  factor: number;
  checkedKeys: Set<string>;
  toggleChecked: (key: string) => void;
  timers: Timer[];
  startTimer: (label: string, durationMins: number) => void;
  dismissTimer: (id: string) => void;
  cookModeOpen: boolean;
  cookStepIndex: number;
  openCookMode: () => void;
  closeCookMode: () => void;
  setCookStepIndex: (i: number) => void;
  mobileTab: "ingredients" | "method";
  setMobileTab: (tab: "ingredients" | "method") => void;
};

const RecipeContext = createContext<RecipeContextValue | null>(null);

export function RecipeProvider({ recipe, children }: { recipe: Recipe; children: ReactNode }) {
  const [servingsCount, setServingsCount] = useState(recipe.servings.count);
  const [checkedKeys, setCheckedKeys] = useState<Set<string>>(new Set());
  const [timers, setTimers] = useState<Timer[]>([]);
  const [cookModeOpen, setCookModeOpen] = useState(false);
  const [cookStepIndex, setCookStepIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState<"ingredients" | "method">("ingredients");

  const factor = scaleFactor(servingsCount, recipe.servings.count);

  const toggleChecked = useCallback((key: string) => {
    setCheckedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const startTimer = useCallback((label: string, durationMins: number) => {
    const id = `${label}-${Date.now()}`;
    setTimers((prev) => [
      ...prev,
      { id, label, durationMins, endsAt: Date.now() + durationMins * 60_000 },
    ]);
  }, []);

  const dismissTimer = useCallback((id: string) => {
    setTimers((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openCookMode = useCallback(() => {
    setCookStepIndex(0);
    setCookModeOpen(true);
  }, []);

  const closeCookMode = useCallback(() => setCookModeOpen(false), []);

  const value = useMemo(
    () => ({
      recipe,
      servingsCount,
      setServingsCount,
      factor,
      checkedKeys,
      toggleChecked,
      timers,
      startTimer,
      dismissTimer,
      cookModeOpen,
      cookStepIndex,
      openCookMode,
      closeCookMode,
      setCookStepIndex,
      mobileTab,
      setMobileTab,
    }),
    [
      recipe,
      servingsCount,
      factor,
      checkedKeys,
      toggleChecked,
      timers,
      startTimer,
      dismissTimer,
      cookModeOpen,
      cookStepIndex,
      openCookMode,
      closeCookMode,
      mobileTab,
    ]
  );

  return <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>;
}

export function useRecipeState() {
  const ctx = useContext(RecipeContext);
  if (!ctx) throw new Error("useRecipeState must be used within RecipeProvider");
  return ctx;
}
