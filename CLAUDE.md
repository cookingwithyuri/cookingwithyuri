# CLAUDE.md — Cooking with Yuri

This file briefs future Claude Code sessions on how this repo works and how to publish a new recipe. Read `BUILD_BRIEF.md` for the full V1 spec — this file is the operational summary for ongoing work.

## Stack

Next.js (App Router, TypeScript), Tailwind CSS v4 (tokens in `src/app/globals.css` under `@theme`), Framer Motion (`motion` package) + Lenis for scroll, zod for content validation. Static generation throughout except `/api/newsletter` (the only server route). Fonts (Fraunces, Inter) are self-hosted via `next/font/local` from `src/fonts/`.

## Content schema (§4 of the brief)

Defined in `src/lib/schema.ts` (zod). One JSON file per recipe in `content/recipes/<slug>.json`; hero image at `public/images/recipes/<slug>/hero.jpg`. `src/lib/recipes.ts` loads and validates every file at build/dev time — **the build fails on invalid content**, which is the schema's enforcement mechanism.

**Validation command:**

```bash
npm run validate   # fast, content-only check (no full build)
npm run build      # also validates, as part of a real build
```

## Publishing a new recipe

When the owner says something like *"New recipe: saganaki, notes below, photos in ~/Desktop/saganaki, reel is `<url>`"*:

1. **Write the content file.** Create `content/recipes/saganaki.json` conforming to the schema in `src/lib/schema.ts`:
   - Write the `excerpt` in Yuri's established voice — warm, precise, romantic about place, never pretentious. Read a few existing excerpts in `content/recipes/*.json` first to match tone before writing.
   - Parse flat ingredient text into `{qty, unit, item, note}` using `src/lib/ingredient-parser.ts`'s `parseIngredientLine()` (best-effort — check its output, don't trust it blindly on unusual phrasing).
   - Assign the next `number` (one more than the current highest in `content/recipes/`) and a real `published` ISO date (today, or the actual publish date the owner gives you).
   - Set `place` from what the owner tells you — **never infer or invent a country/city** that wasn't stated.
   - Write `hero_alt` as a concise, accurate description grounded in the dish/excerpt — not generic.
2. **Process the photo.** Resize the hero image to ≤2400px wide, strip EXIF (including GPS), save as `public/images/recipes/saganaki/hero.jpg`. `sharp` (already a dependency) strips metadata by default unless `.withMetadata()` is called — don't call it. See `scripts/import-seed.ts`'s `downloadHeroImage()` for the exact resize/encode pattern to follow.
3. **Validate and preview.** Run `npm run validate`, then `npm run dev` and show the owner the rendered recipe page before committing anything.
4. **Commit and push.**
   ```
   git commit -m "feat(recipe): saganaki — No. 08"
   git push
   ```
   Pushing to `main` triggers a Vercel deploy.
5. **Ask about `featured`.** Remind the owner whether `featured: true` should move to the new recipe (exactly one recipe must have `featured: true` — `getAllRecipes()` throws otherwise).

## Design-system guardrails

- Palette and type tokens (`src/app/globals.css`) are law. **No new colours** beyond the §5.1 table. One accent (`terracotta`) per view.
- Any new component follows the motion spec (§6 of the brief): easing `[0.16, 1, 0.3, 1]`, reveal-once semantics, and must be gated behind `usePrefersReducedMotion()` (`src/lib/motion.ts`) if it animates anything beyond a simple fade.
- Sentence case everywhere except the `<Stamp>` component's letterspaced caps.

## Never invent

Never invent biographical copy, recipe content, place details, or timings that weren't given to you. If something's missing (a photo, a bio paragraph, an ingredient amount), leave a clearly marked placeholder (see `TODO_OWNER_*` markers in `src/app/about/page.tsx` for the pattern) and ask — don't guess.

## Known open items (as of V1 launch)

These were flagged during the build and still need the owner's input:

- `src/app/about/page.tsx`: `TODO_OWNER_PHOTO` portrait and `TODO_OWNER_COPY` ~300-word bio are placeholders.
- `CONTACT_EMAIL` in `src/app/about/page.tsx` is a placeholder (`hello@cookingwithyuri.com`) pending confirmation.
- `BUTTONDOWN_API_KEY` isn't set anywhere yet — newsletter form fails gracefully until it's added as a Vercel env var (see `.env.example`).
- `NEXT_PUBLIC_SITE_URL` should be set to the real domain once connected (defaults to `https://cookingwithyuri.com`).
- `mussels-buzara`'s `prep_time_mins`/`cook_time_mins` are `0` in the source data (missing, not actually instant) — needs a real number.
- `content/recipes/*.json` `published` dates are placeholders (sequential weekly dates derived from import order) — replace with real dates if they matter to you.
- The `/bakes` empty state references a "shokupan reel" per the brief but no such recipe/asset exists yet — currently a generic coming-soon instead.
