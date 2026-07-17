import { describe, expect, it } from "vitest";
import { buildRecipeJsonLd, recipeJsonLdSchema, toIso8601Duration } from "./json-ld";
import type { Recipe } from "./schema";

const baseRecipe: Recipe = {
  title: "Mussels Buzara",
  slug: "mussels-buzara",
  number: 7,
  category: "Mains",
  place: { country: "Croatia" },
  tags: ["Croatian", "Seafood"],
  excerpt: "A celebration of simplicity and the sea.",
  prep_time_mins: 20,
  cook_time_mins: 15,
  servings: { count: 4, unit: "serves" },
  hero_image: "/images/recipes/mussels-buzara/hero.jpg",
  hero_alt: "A pan of mussels buzara",
  instagram_reel: "https://www.instagram.com/reel/DQ7R4dzDJAs/",
  ingredients: [
    { items: [{ qty: 1, unit: "kg", item: "mussels", note: "cleaned" }] },
  ],
  method: [{ steps: [{ text: "Rinse the mussels." }, { text: "Steam for 5 minutes." }] }],
  notes: "Serve with bread.",
  published: "2026-07-12T09:00:00.000Z",
  featured: true,
};

describe("toIso8601Duration", () => {
  it("formats minutes-only durations", () => {
    expect(toIso8601Duration(45)).toBe("PT45M");
  });
  it("formats hour+minute durations", () => {
    expect(toIso8601Duration(90)).toBe("PT1H30M");
  });
  it("returns undefined for zero/negative (unlisted time)", () => {
    expect(toIso8601Duration(0)).toBeUndefined();
  });
});

describe("buildRecipeJsonLd", () => {
  it("produces schema-valid output for a flat-method recipe with a reel", () => {
    const jsonLd = buildRecipeJsonLd(baseRecipe);
    expect(() => recipeJsonLdSchema.parse(jsonLd)).not.toThrow();
    expect(jsonLd.recipeCuisine).toBe("Croatia");
    expect(jsonLd.recipeIngredient).toEqual(["1 kg mussels (cleaned)"]);
    expect(jsonLd.recipeInstructions).toHaveLength(2);
    expect(jsonLd.video?.embedUrl).toBe("https://www.instagram.com/reel/DQ7R4dzDJAs/embed");
  });

  it("groups sectioned methods into HowToSection and omits video without a reel", () => {
    const sectioned: Recipe = {
      ...baseRecipe,
      instagram_reel: null,
      method: [
        { section: "Sauce", steps: [{ text: "Make the sauce." }] },
        { section: "Assembly", steps: [{ text: "Combine." }] },
      ],
    };
    const jsonLd = buildRecipeJsonLd(sectioned);
    expect(jsonLd.recipeInstructions).toEqual([
      { "@type": "HowToSection", name: "Sauce", itemListElement: [{ "@type": "HowToStep", text: "Make the sauce." }] },
      { "@type": "HowToSection", name: "Assembly", itemListElement: [{ "@type": "HowToStep", text: "Combine." }] },
    ]);
    expect(jsonLd.video).toBeUndefined();
  });
});
