"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import type { Recipe } from "@/lib/schema";
import { Stamp } from "./Stamp";
import { PinIcon } from "./PinIcon";
import { formatTotalTime } from "@/lib/format";

/** §7.1/§7.2 recipe card with §6.4 hover micro-interactions. */
export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const [hovered, setHovered] = useState(false);
  const totalTime = formatTotalTime(recipe.prep_time_mins, recipe.cook_time_mins);
  const placeLabel = recipe.place.city
    ? `${recipe.place.city}, ${recipe.place.country}`
    : recipe.place.country;

  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className="group block rounded-card border border-linen bg-white overflow-hidden"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <Image
          src={recipe.hero_image}
          alt={recipe.hero_alt}
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute left-3 top-3">
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.9 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Stamp
                  slug={recipe.slug}
                  country={recipe.place.country}
                  number={recipe.number}
                  year={recipe.published.slice(0, 4)}
                  size="sm"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="p-4">
        <span className="inline-flex items-center gap-1.5 text-caption text-stone">
          <PinIcon />
          {placeLabel}
        </span>
        <p className="relative mt-1 inline-block font-display text-h3 text-ink">
          {recipe.title}
          <span className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left scale-x-0 bg-terracotta transition-transform duration-300 group-hover:scale-x-100" />
        </p>
        <p className="mt-2 text-caption text-stone">
          {totalTime ?? "Time TBC"} · {recipe.servings.unit === "makes" ? "makes" : "serves"}{" "}
          {recipe.servings.count}
        </p>
      </div>
    </Link>
  );
}
