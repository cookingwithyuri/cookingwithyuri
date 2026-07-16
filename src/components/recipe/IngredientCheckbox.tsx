"use client";

import { motion } from "motion/react";

export function IngredientCheckbox({ checked }: { checked: boolean }) {
  return (
    <span
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
        checked ? "border-terracotta bg-terracotta" : "border-linen bg-white"
      }`}
    >
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none">
        <motion.path
          d="M3 8.5 6.5 12 13 4.5"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        />
      </svg>
    </span>
  );
}
