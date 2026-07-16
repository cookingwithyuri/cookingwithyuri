"use client";

import { motion } from "motion/react";
import { hashToRange } from "@/lib/hash";
import { usePrefersReducedMotion } from "@/lib/motion";

/** §5.4 passport-stamp collection system + §6.3 ink-press entrance animation. */
export function Stamp({
  slug,
  country,
  number,
  year,
  size = "md",
}: {
  slug: string;
  country: string;
  number: number;
  year: string;
  size?: "sm" | "md";
}) {
  const reducedMotion = usePrefersReducedMotion();
  const restingRotation = -1 * hashToRange(slug, 3, 7);

  return (
    <motion.div
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { scale: 2.2, rotate: 0, opacity: 0 }
      }
      whileInView={
        reducedMotion
          ? { opacity: 1 }
          : { scale: [2.2, 0.94, 1], rotate: restingRotation, opacity: 1 }
      }
      viewport={{ once: true }}
      transition={
        reducedMotion ? { duration: 0.2 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
      }
      style={{ rotate: restingRotation }}
      className={`inline-flex flex-col items-center justify-center border-2 border-terracotta-deep bg-transparent text-terracotta-deep ${
        size === "sm" ? "px-3 py-1.5 gap-0.5" : "px-4 py-2 gap-1"
      }`}
    >
      <span
        className={`font-body font-medium uppercase tracking-[0.15em] ${
          size === "sm" ? "text-[10px]" : "text-xs"
        }`}
      >
        {country}
      </span>
      <span
        className={`font-display uppercase tracking-[0.1em] ${
          size === "sm" ? "text-xs" : "text-sm"
        }`}
      >
        Recipe No. {String(number).padStart(2, "0")}
      </span>
      <span
        className={`font-body font-medium uppercase tracking-[0.15em] ${
          size === "sm" ? "text-[10px]" : "text-xs"
        }`}
      >
        {year}
      </span>
    </motion.div>
  );
}
