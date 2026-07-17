import type { Recipe } from "@/lib/schema";

/** §6.4: dish-name marquee, 18s loop, pauses on hover. */
export function Marquee({ recipes }: { recipes: Recipe[] }) {
  const names = recipes.map((r) => r.title);
  const loop = [...names, ...names];

  return (
    <div className="overflow-hidden border-y border-linen py-4">
      <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
        {loop.map((name, i) => (
          <span
            key={i}
            className="whitespace-nowrap text-caption font-medium uppercase tracking-[0.15em] text-stone"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
