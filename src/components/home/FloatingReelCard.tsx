"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { Recipe } from "@/lib/schema";
import { usePrefersReducedMotion } from "@/lib/motion";

/** §6.2 step 5: floating reel card — vertical drift loop + mouse-parallax (desktop only). */
export function FloatingReelCard({
  recipe,
  depth,
  loopSeconds,
  mouseX,
  mouseY,
  className,
}: {
  recipe: Recipe;
  depth: number;
  loopSeconds: number;
  mouseX: ReturnType<typeof useMotionValue<number>>;
  mouseY: ReturnType<typeof useMotionValue<number>>;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const parallaxX = useSpring(useTransform(mouseX, (v) => v * depth), {
    stiffness: 260,
    damping: 24,
  });
  const parallaxY = useSpring(useTransform(mouseY, (v) => v * depth), {
    stiffness: 260,
    damping: 24,
  });

  return (
    <motion.div style={{ x: parallaxX, y: parallaxY }} className={className}>
      <motion.div
        animate={reducedMotion ? {} : { y: [-10, 10, -10] }}
        transition={
          reducedMotion ? {} : { duration: loopSeconds, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <Link
          href={`/recipes/${recipe.slug}`}
          className="block w-32 overflow-hidden rounded-card border border-linen bg-white shadow-lg sm:w-40"
        >
          <div className="relative aspect-[9/16]">
            <Image src={recipe.hero_image} alt={recipe.hero_alt} fill sizes="160px" className="object-cover" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-flour/90 text-espresso">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}
