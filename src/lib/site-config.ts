/** §6.2 homepage hero copy — owner-editable in one place. */
export const HERO_COPY = {
  eyebrow: "FROM MY KITCHEN IN LONDON",
  headline: ["Honest", "food,", "cooked", "with", "love."],
  headlineAccentWord: "love.",
  supporting:
    "Every recipe here is tied to a place — cooked, photographed and written up in a London kitchen.",
} as const;

export const INSTAGRAM_HANDLE = "@cookingwithyuri";
export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/cookingwithyuri/";

// TODO_OWNER: confirm the production domain once it's connected (§13 step 7).
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://cookingwithyuri.com";
