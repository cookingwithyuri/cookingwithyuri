import Link from "next/link";
import Image from "next/image";
import type { Recipe } from "@/lib/schema";
import { Reveal } from "@/components/Reveal";

/** §7.1 item 5 — thumbnail + play, links to the recipe page (not Instagram). */
export function FromTheReels({ recipes }: { recipes: Recipe[] }) {
  if (recipes.length === 0) return null;

  return (
    <section className="mx-auto max-w-content px-5 py-16 lg:px-8 lg:py-24">
      <h2 className="font-display text-h2">From the reels</h2>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {recipes.slice(0, 3).map((recipe, i) => (
          <Reveal key={recipe.slug} index={i}>
            <Link
              href={`/recipes/${recipe.slug}`}
              className="group block overflow-hidden rounded-card border border-linen bg-white"
            >
              <div className="relative aspect-[9/16]">
                <Image
                  src={recipe.hero_image}
                  alt={recipe.hero_alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-flour/90 text-espresso">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </span>
              </div>
              <p className="p-3 font-display text-h3">{recipe.title}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
