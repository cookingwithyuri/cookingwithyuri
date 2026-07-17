import Link from "next/link";
import { placeCounts } from "@/lib/recipe-search";
import type { Recipe } from "@/lib/schema";

export function CollectionSoFar({ recipes }: { recipes: Recipe[] }) {
  const places = placeCounts(recipes);

  return (
    <section className="bg-flour-deep py-16 lg:py-24">
      <div className="mx-auto max-w-content px-5 lg:px-8">
        <h2 className="font-display text-h2">The collection so far</h2>
        <div className="mt-6 flex gap-3 overflow-x-auto pb-2">
          {places.map(({ country, count }) => (
            <Link
              key={country}
              href={`/recipes?place=${encodeURIComponent(country)}`}
              className="flex shrink-0 items-center gap-2 rounded-full border border-linen bg-white px-5 py-3 text-body text-ink hover:border-terracotta"
            >
              {country}
              <span className="font-display tabular-nums text-terracotta-deep">{count}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
