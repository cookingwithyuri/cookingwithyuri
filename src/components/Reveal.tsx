"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { usePrefersReducedMotion, EASE_OUT } from "@/lib/motion";

/** §6.1: scroll-reveal that animates once, never re-triggers. Stagger via `index`. */
export function Reveal({
  children,
  index = 0,
  className,
}: {
  children: ReactNode;
  index?: number;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={
        reducedMotion
          ? { duration: 0.2 }
          : { duration: 0.7, delay: index * 0.09, ease: EASE_OUT }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
