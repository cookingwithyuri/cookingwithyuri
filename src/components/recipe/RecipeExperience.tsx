"use client";

import Link from "next/link";
import Image from "next/image";
import type { Recipe } from "@/lib/schema";
import { RecipeProvider, useRecipeState } from "./RecipeContext";
import { Stamp } from "@/components/Stamp";
import { PinIcon } from "@/components/PinIcon";
import { Button } from "@/components/Button";
import { CookModeButton, FloatingCookModeButton } from "./CookModeButton";
import { IngredientsPanel } from "./IngredientsPanel";
import { MethodSteps } from "./MethodSteps";
import { MobileTabs } from "./MobileTabs";
import { YurisNote } from "./YurisNote";
import { ReelEmbed } from "./ReelEmbed";
import { NextInCollection } from "./NextInCollection";
import { CookMode } from "./CookMode";
import { TimerFloatingPill } from "./TimerFloatingPill";
import { formatTotalTime } from "@/lib/format";
import { ServingsStepper } from "./ServingsStepper";

function RecipeHero({ recipe }: { recipe: Recipe }) {
  const totalTime = formatTotalTime(recipe.prep_time_mins, recipe.cook_time_mins);
  const placeLabel = recipe.place.city ? `${recipe.place.city}, ${recipe.place.country}` : recipe.place.country;

  return (
    <div className="grid gap-8 py-10 lg:grid-cols-2 lg:items-center lg:gap-12 lg:py-16">
      <div>
        <Link
          href={`/recipes?place=${encodeURIComponent(recipe.place.country)}`}
          className="mb-3 inline-flex items-center gap-1.5 text-caption font-medium text-slate hover:text-terracotta-deep"
        >
          <PinIcon />
          {placeLabel}
        </Link>
        <h1 className="font-display text-display-xl text-ink">{recipe.title}</h1>
        <p className="mt-4 text-body text-slate">{recipe.excerpt}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {totalTime && <span className="text-body text-ink">{totalTime}</span>}
          <ServingsStepper />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <CookModeButton />
          {recipe.instagram_reel && (
            <Button variant="secondary" href="#reel">
              Watch the reel
            </Button>
          )}
        </div>
      </div>

      <div className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-card">
          <Image
            src={recipe.hero_image}
            alt={recipe.hero_alt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="absolute left-4 top-4">
          <Stamp
            slug={recipe.slug}
            country={recipe.place.country}
            number={recipe.number}
            year={recipe.published.slice(0, 4)}
          />
        </div>
      </div>
    </div>
  );
}

function RecipeBody({ recipe }: { recipe: Recipe }) {
  return (
    <div className="pb-16">
      <MobileTabs recipe={recipe} />

      <div className="hidden lg:grid lg:grid-cols-[360px_1fr] lg:gap-12">
        <IngredientsPanel sticky />
        <MethodSteps recipe={recipe} />
      </div>

      {recipe.notes && (
        <div className="mt-10 max-w-reading">
          <YurisNote notes={recipe.notes} />
        </div>
      )}

      {recipe.instagram_reel && (
        <div id="reel" className="mt-10">
          <ReelEmbed url={recipe.instagram_reel} title={recipe.title} />
        </div>
      )}
    </div>
  );
}

function RecipeExperienceInner({
  recipe,
  prev,
  next,
}: {
  recipe: Recipe;
  prev?: Recipe;
  next?: Recipe;
}) {
  useRecipeState(); // ensures this subtree is inside the provider

  return (
    <div className="mx-auto max-w-content px-5 lg:px-8">
      <RecipeHero recipe={recipe} />
      <RecipeBody recipe={recipe} />
      <div className="pb-16">
        <h2 className="mb-4 font-display text-h2">Next in the collection</h2>
        <NextInCollection prev={prev} next={next} />
      </div>
      <CookMode />
      <TimerFloatingPill />
      <FloatingCookModeButton />
    </div>
  );
}

export function RecipeExperience({
  recipe,
  prev,
  next,
}: {
  recipe: Recipe;
  prev?: Recipe;
  next?: Recipe;
}) {
  return (
    <RecipeProvider recipe={recipe}>
      <RecipeExperienceInner recipe={recipe} prev={prev} next={next} />
    </RecipeProvider>
  );
}
