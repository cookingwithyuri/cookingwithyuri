import Link from "next/link";
import Image from "next/image";
import type { Recipe } from "@/lib/schema";

function RecipeCardLink({ recipe, label }: { recipe: Recipe; label: string }) {
  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className="group flex items-center gap-4 rounded-card border border-linen bg-white p-4"
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[8px]">
        <Image
          src={recipe.hero_image}
          alt={recipe.hero_alt}
          fill
          sizes="64px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div>
        <p className="text-caption uppercase tracking-wide text-stone">{label}</p>
        <p className="font-display text-h3">{recipe.title}</p>
      </div>
    </Link>
  );
}

export function NextInCollection({ prev, next }: { prev?: Recipe; next?: Recipe }) {
  if (!prev && !next) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {prev && <RecipeCardLink recipe={prev} label={`No. ${String(prev.number).padStart(2, "0")}`} />}
      {next && <RecipeCardLink recipe={next} label={`No. ${String(next.number).padStart(2, "0")}`} />}
    </div>
  );
}
