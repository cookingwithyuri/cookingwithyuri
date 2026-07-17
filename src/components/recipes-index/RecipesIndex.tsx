"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { Category, Recipe } from "@/lib/schema";
import { filterRecipes, sortRecipes, placeCounts, type SortMode } from "@/lib/recipe-search";
import { RecipeCard } from "@/components/RecipeCard";

const COURSES: (Category | "All")[] = ["All", "Starters", "Mains", "Snacks", "Desserts", "Bakes"];

type Filters = { query: string; course: Category | "All"; place: string; sort: SortMode };

const DEFAULT_FILTERS: Filters = { query: "", course: "All", place: "All", sort: "newest" };

/** The full grid always renders from `recipes` on first paint (static, SEO/LCP
 * friendly per §3/§10) — URL filter state is only read/applied client-side
 * after mount, per §7.2's "client-side over a build-generated index" spec. */
export function RecipesIndex({
  recipes,
  heading,
  intro,
  lockedCourse,
}: {
  recipes: Recipe[];
  heading: string;
  intro?: string;
  lockedCourse?: Category;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = useState<Filters>({
    ...DEFAULT_FILTERS,
    course: lockedCourse ?? "All",
  });

  // One-time sync from the URL (shareable filtered links) once mounted.
  // window is unavailable during SSR, so this can't be computed at render
  // time — the static shell intentionally renders the full unfiltered list
  // first, then corrects to the shared URL's filters immediately on mount.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilters({
      query: params.get("q") ?? "",
      course: lockedCourse ?? ((params.get("course") as Category | "All") || "All"),
      place: params.get("place") || "All",
      sort: (params.get("sort") as SortMode) || "newest",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const places = useMemo(() => placeCounts(recipes), [recipes]);

  const results = useMemo(() => {
    const filtered = filterRecipes(recipes, filters);
    return sortRecipes(filtered, filters.sort);
  }, [recipes, filters]);

  function updateFilters(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    setFilters(next);

    const params = new URLSearchParams();
    if (next.query) params.set("q", next.query);
    if (!lockedCourse && next.course !== "All") params.set("course", next.course);
    if (next.place !== "All") params.set("place", next.place);
    if (next.sort !== "newest") params.set("sort", next.sort);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function reset() {
    updateFilters(DEFAULT_FILTERS);
  }

  return (
    <div className="mx-auto max-w-content px-5 py-10 lg:px-8 lg:py-16">
      <h1 className="font-display text-display-xl text-ink">{heading}</h1>
      {intro && <p className="mt-2 text-body text-slate">{intro}</p>}
      <p className="mt-2 text-caption text-stone">
        A collection of {recipes.length}, and counting
      </p>

      <div className="mt-8 flex flex-col gap-4">
        <input
          type="search"
          value={filters.query}
          onChange={(e) => updateFilters({ query: e.target.value })}
          placeholder="Search recipes, places, or “20 minutes”"
          className="w-full rounded-full border border-linen bg-white px-5 py-3 text-body text-ink placeholder:text-stone focus:border-terracotta focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          {!lockedCourse && (
            <div className="flex flex-wrap gap-2">
              {COURSES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateFilters({ course: c })}
                  className={`rounded-full border px-4 py-2 text-caption font-medium min-h-11 ${
                    filters.course === c
                      ? "border-terracotta bg-terracotta text-flour"
                      : "border-linen text-ink hover:border-terracotta"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filters.place}
              onChange={(e) => updateFilters({ place: e.target.value })}
              className="rounded-full border border-linen bg-white px-4 py-2.5 text-caption font-medium text-ink"
            >
              <option value="All">All places</option>
              {places.map(({ country, count }) => (
                <option key={country} value={country}>
                  {country} ({count})
                </option>
              ))}
            </select>

            <div className="flex rounded-full border border-linen p-1">
              {(["newest", "quickest"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateFilters({ sort: mode })}
                  className={`rounded-full px-3 py-1.5 text-caption font-medium capitalize min-h-11 ${
                    filters.sort === mode ? "bg-espresso text-flour" : "text-ink"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-6 text-center">
          <p className="text-body text-slate">Nothing in the collection matches that — yet.</p>
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-terracotta px-6 py-2.5 text-body font-medium text-terracotta-deep"
          >
            Reset filters
          </button>
          <div className="grid w-full gap-4 sm:grid-cols-3">
            {sortRecipes(recipes, "newest")
              .slice(0, 3)
              .map((recipe) => (
                <RecipeCard key={recipe.slug} recipe={recipe} />
              ))}
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((recipe) => (
            <RecipeCard key={recipe.slug} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
