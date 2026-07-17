"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import type { Recipe } from "@/lib/schema";
import { Button } from "@/components/Button";
import { FloatingReelCard } from "./FloatingReelCard";
import { HERO_COPY } from "@/lib/site-config";
import { usePrefersReducedMotion, EASE_OUT } from "@/lib/motion";

/** §6.2 homepage hero choreography — the one orchestrated moment. */
export function Hero({ featured, reelRecipes }: { featured: Recipe; reelRecipes: Recipe[] }) {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const swellScale = useTransform(scrollYProgress, [0.5, 1], [1, 1.35]);
  const swellRadius = useTransform(scrollYProgress, [0.5, 1], [16, 0]);
  const imageScale = reducedMotion ? 1 : swellScale;
  const imageRadius = reducedMotion ? 16 : swellRadius;

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  return (
    <div ref={containerRef} className="relative h-[100vh] lg:h-[180vh]">
      <div
        onMouseMove={onMouseMove}
        className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden px-5 pt-20 lg:flex-row lg:items-center lg:gap-12 lg:px-8 lg:pt-16"
      >
        <div className="lg:w-1/2">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reducedMotion ? 0 : 0.2, duration: reducedMotion ? 0.2 : 0.6 }}
            className="text-caption font-medium uppercase tracking-[0.15em] text-stone"
          >
            {HERO_COPY.eyebrow}
          </motion.p>

          <h1 className="mt-4 font-display text-display-xl text-ink">
            {HERO_COPY.headline.map((word, i) => (
              <motion.span
                key={i}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 26, rotate: -4 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, rotate: 0 }}
                transition={{
                  delay: reducedMotion ? 0 : 0.5 + i * 0.12,
                  duration: reducedMotion ? 0.2 : 0.7,
                  ease: EASE_OUT,
                }}
                className={`inline-block ${word === HERO_COPY.headlineAccentWord ? "text-terracotta" : ""}`}
              >
                {word}
                {i < HERO_COPY.headline.length - 1 ? " " : ""}
              </motion.span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducedMotion ? 0 : 1.4, duration: reducedMotion ? 0.2 : 0.6 }}
          >
            <p className="mt-5 max-w-md text-body text-slate">{HERO_COPY.supporting}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={`/recipes/${featured.slug}`}>Start cooking</Button>
              <Button variant="secondary" href="/recipes">
                Browse the collection
              </Button>
            </div>
          </motion.div>
        </div>

        <div className="relative mt-10 flex-1 lg:mt-0">
          <motion.div
            initial={{ scale: reducedMotion ? 1 : 1.06, opacity: reducedMotion ? 1 : 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: reducedMotion ? 0 : 1.6, duration: reducedMotion ? 0.2 : 0.9, ease: EASE_OUT }}
            className="relative aspect-[4/5] w-full overflow-hidden lg:aspect-auto lg:h-[60vh]"
            style={{ scale: imageScale, borderRadius: imageRadius }}
          >
            <Link href={`/recipes/${featured.slug}`} className="absolute inset-0">
              <Image
                src={featured.hero_image}
                alt={featured.hero_alt}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </Link>
          </motion.div>

          {reelRecipes[0] && (
            <FloatingReelCard
              recipe={reelRecipes[0]}
              depth={18}
              loopSeconds={5}
              mouseX={mouseX}
              mouseY={mouseY}
              className="absolute -left-4 top-6 hidden lg:block"
            />
          )}
          {reelRecipes[1] && (
            <FloatingReelCard
              recipe={reelRecipes[1]}
              depth={34}
              loopSeconds={6.5}
              mouseX={mouseX}
              mouseY={mouseY}
              className="absolute -right-4 bottom-10 hidden lg:block"
            />
          )}
          {reelRecipes[0] && (
            <FloatingReelCard
              recipe={reelRecipes[0]}
              depth={0}
              loopSeconds={5}
              mouseX={mouseX}
              mouseY={mouseY}
              className="absolute -bottom-6 right-4 lg:hidden"
            />
          )}
        </div>
      </div>
    </div>
  );
}
