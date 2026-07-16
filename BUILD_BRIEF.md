# Cooking with Yuri — V1 build brief

This document is the single source of truth for building cookingwithyuri.com. It is written to be handed to Claude Code alongside `recipes.json` (seed content). Build exactly what is specified here; where something is unspecified, choose the quieter, more restrained option and note the decision in the PR description.

---

## 1. Project overview

**What this is.** The permanent home of the Cooking with Yuri food brand: a premium, editorial recipe library where every recipe is tied to a place. Instagram (@cookingwithyuri) is the discovery channel; this site is where recipes live forever, where followers return weekly to actually cook, and where the brand compounds.

**Positioning in one line:** *Every recipe is a place.* Croatian coast, Bangkok street corner, Cantonese bakery, Rio sweet shop, British pub — recipes are presented as a growing, numbered collection of journeys, cooked in a London kitchen by a cook with Italian roots.

**Audience.** Home cooks arriving from Instagram reels and Google recipe search, on mobile first (assume ≥70% mobile traffic). They come to (a) get the full recipe behind a reel, (b) cook from their phone in the kitchen, (c) browse for what to cook next.

**Success criteria for V1.**
- A visitor from a reel finds the recipe in ≤2 taps and can cook it start-to-finish from their phone.
- The homepage makes a first-time visitor understand the brand in 5 seconds and feel it's premium.
- Every recipe page is eligible for Google rich results (valid Recipe JSON-LD).
- Publishing a new recipe takes the owner under 5 minutes via Claude Code.

**Owner.** Yuri — London based, publishes recipes + reels roughly weekly, batch-produces content on Sundays, edits on a MacBook Pro (M4 Pro). Non-negotiables: light/warm theme (never dark), food photography is the star, quality over feature count.

---

## 2. V1 scope

**In scope (build now):**
1. Home page with cinematic above-the-fold motion (spec §7.1)
2. Recipes index with search + dual filtering (course × place) (§7.2)
3. Recipe detail page: hero, servings scaler, checkable ingredients, method, Yuri's notes, reel embed, shopping list (§7.3)
4. Cook mode (full-screen step-by-step) (§8)
5. In-house shopping list with copy/share (§9, phase 1 only)
6. Bakes page (filtered view with its own intro) (§7.4)
7. My story page incl. contact (§7.5)
8. Newsletter capture ("Postcards from my kitchen") — form + provider integration (§11)
9. Recipe JSON-LD, sitemap, OG images, performance budget (§10)
10. Repo `CLAUDE.md` documenting the publishing workflow (§12)
11. 404 page (on-brand, suggests 3 recipes)

**Out of scope for V1 (design for, don't build):**
- "Shop this recipe" supermarket handoff (Tesco/Sainsbury's/Ocado/Asda/Waitrose via Samsung Food widget or Pepesto API) — but the ingredients panel must reserve the CTA slot (§9 phase 2)
- The Map page (interactive world map of the collection) — nav may include it as "coming soon" only if it can be done tastefully; otherwise omit from nav
- User accounts, saved favourites, comments, ratings
- CMS/admin UI (publishing is repo-based by design)
- Multi-language (note: owner is studying Italian; an Italian version is a plausible future — keep copy in components out of markup where cheap to do so)

---

## 3. Tech stack

- **Framework:** Next.js (latest stable, App Router), TypeScript, static generation for all content pages (SSG). No server runtime needed for V1.
- **Styling:** Tailwind CSS with the design tokens in §5 defined in the Tailwind theme. No component library — bespoke components only.
- **Motion:** Framer Motion (`motion` package) for reveals/springs + Lenis for smooth scrolling + IntersectionObserver/`useScroll` for scroll-driven effects. GSAP not needed; do not add it.
- **Content:** one JSON file per recipe in `/content/recipes/*.json` (schema §4), images in `/public/images/recipes/<slug>/`. Seed by splitting the provided `recipes.json`.
- **Images:** `next/image` everywhere; hero images priority-loaded; AVIF/WebP; blur placeholders generated at build.
- **Fonts:** self-hosted via `next/font` (§5.2). No external font CDN at runtime.
- **Search/filter:** client-side over a build-generated index (10–100 recipes; no search service).
- **Deployment:** Vercel, connected to the GitHub repo, auto-deploy on push to `main`. Preview deploys on PRs.
- **Analytics:** Vercel Analytics or Plausible (owner to pick; default Vercel Analytics).

Repo layout:

```
/content/recipes/<slug>.json
/public/images/recipes/<slug>/hero.jpg (+ step images later)
/src/app/...            # routes
/src/components/...
/src/lib/recipes.ts     # load, validate (zod), derive index
/CLAUDE.md              # publishing workflow (§12)
/BUILD_BRIEF.md         # this file
```

---

## 4. Content model

Recipe JSON schema (validate with zod at build; build fails on invalid content):

```
{
  title: string
  slug: string                     // kebab-case, unique, from title
  number: number                   // position in the collection ("Recipe No. 07"), assigned at publish, never reused
  category: "Starters"|"Mains"|"Snacks"|"Desserts"|"Bakes"
  place: { city?: string, country: string, blurb?: string }   // e.g. { city:"Bangkok", country:"Thailand" }
  tags: string[]
  excerpt: string                  // Yuri's editorial intro, 60–120 words, his voice
  prep_time_mins: number
  cook_time_mins: number
  servings: { count: number, unit: "serves"|"makes" }
  hero_image: string               // /images/recipes/<slug>/hero.jpg
  instagram_reel: string | null
  ingredients: IngredientGroup[]   // [{ section?: string, items: Ingredient[] }]
  method: MethodGroup[]            // [{ section?: string, steps: Step[] }]
  notes: string | null             // "Yuri's note"
  published: string                // ISO date
  featured: boolean                // exactly one recipe true at a time → homepage hero
}

Ingredient = { qty?: number, unit?: string, item: string, note?: string }
  // qty/unit parsed so the servings scaler works; free-text items (e.g. "Thai holy basil") have no qty
Step = { text: string, timer_mins?: number }   // timer_mins renders a start-timer chip
```

**Seed content.** `recipes.json` (provided) contains 10 recipes extracted from the old Lovable site. Actions:
- **Import 7:** mussels-buzara, pad-kra-pao, bao-buns-with-char-siu-pork, brigadeiro, cottage-pie, sticky-toffee-pudding, kind-bars. Parse their flat ingredient strings into `{qty, unit, item}` where possible. Preserve Yuri's excerpts and notes verbatim — that's the brand voice.
- **Drop 3** flagged `content_flag: SUSPECTED DEMO` (classic-italian-meatballs, crispy-bruschetta, chocolate-lava-cake): stock images and generic copy, not the owner's work.
- **cottage-pie:** owner-confirmed as cottage pie (beef); seed data already corrected. The old Lovable hero image lives under the `shepherds-pie/` storage path — download it into `/public/images/recipes/cottage-pie/hero.jpg`.
- Hero images currently live at Supabase public URLs (`image_base` + `hero_image` in recipes.json). Download each at build-setup time into `/public/images/recipes/<slug>/hero.jpg` so the site owns its assets.
- Assign `number` by `published`/created order (1–7). Set `featured: true` on the most visually strong dish (default: mussels-buzara) — owner can change.

---

## 5. Design system

The direction is **warm editorial food-magazine**: a sunlit kitchen, not a template. Food photography is the loudest element on every page; the design's job is to frame it. One aesthetic risk carries the identity: the **passport-stamp collection system** (§5.4). Everything else stays quiet and precise. Explicitly avoid generic AI-site tells: no gradient meshes, no glassmorphism, no three-card feature rows with icons, no lorem-style marketing copy.

### 5.1 Palette

| Token | Hex | Use |
|---|---|---|
| `flour` | `#FAF6EE` | Page canvas |
| `flour-deep` | `#F3EDDF` | Alternate section bands, cards on cards |
| `linen` | `#E8DFCE` | Hairline borders, dividers |
| `terracotta` | `#D85A30` | THE accent: primary CTAs, stamps, active states. One accent per view. |
| `terracotta-deep` | `#993C1D` | Accent text on light, hover state |
| `espresso` | `#4A1B0C` | High-emphasis buttons, footer background |
| `ink` | `#2C2C2A` | Headlines, body headings |
| `slate` | `#5F5E5A` | Body text |
| `stone` | `#888780` | Captions, metadata |
| `basil` | `#0F6E56` | Sparing: freshness tags ("post-gym fuel", "under 30 mins") only |

White (`#FFFFFF`) is used for raised cards on the flour canvas. No pure black anywhere. No colour may be introduced beyond this table.

### 5.2 Typography

- **Display:** Fraunces (variable, optical sizing on; use SOFT/WONK axes subtly at large sizes). Dish names, page headlines, pull quotes, collection numbers. Weight 400–500 only — Fraunces carries personality without bolding.
- **Body/UI:** Inter (variable). Ingredients, steps, navigation, captions. Weights 400/500 only.
- Scale (desktop → mobile): display-xl 64→40, display 44→32, h2 28→24, h3 20→18, body 17→16, caption 13. Line-height 1.1 on display, 1.65 on body.
- Sentence case everywhere including nav and buttons. Dish names keep their natural capitalisation.
- Numerals in metadata (times, servings, recipe numbers) use Fraunces — it's a signature detail.

### 5.3 Layout & surfaces

- Max content width 1200px; recipe reading column 720px. Generous whitespace — section padding ≥96px desktop / 56px mobile.
- Cards: white, 1px `linen` border, 16px radius, no shadows. Depth comes from photography and motion, not drop shadows.
- Buttons: pill radius. Primary = `espresso` bg / `flour` text. Secondary = 1px `terracotta` border / `terracotta-deep` text. Hover: primary→`terracotta`; add a magnetic micro-translate (§6.4).
- Photography rules: full-bleed or 16px-radius, never circular crops; warm treatment; no duotones or overlays darker than 20%.

### 5.4 Signature: the passport-stamp collection system

Every recipe is a numbered entry in a travelling collection. Manifest it as:
- **The stamp:** a bordered, slightly rotated (−3° to −7°, deterministic per slug) rectangular mark reading `COUNTRY · RECIPE No. NN · YEAR`. 2px `terracotta-deep` border, transparent fill, letterspaced caps (the one exception to sentence case). Appears on recipe heroes and card hovers. Build as a reusable `<Stamp>` component; it should feel ink-pressed (see motion §6.3).
- **Collection numbering:** "No. 07" set in Fraunces appears in recipe metadata and the index.
- **Place line:** every recipe shows `📍 {city}, {country}` (pin icon, not emoji) above its title, linked to the index filtered by that country.
These three elements are the only decoration in the system. Do not add further ornaments (no tickets, no maps, no compasses in V1).

---

## 6. Motion spec

Motion language: **weighted, buttery, orchestrated** — one choreographed moment per page, quiet everywhere else. Reference quality bar: Framer-showcase sites; we match the feel with Framer Motion + Lenis on a light canvas.

### 6.1 Global
- Lenis smooth scroll, `lerp: 0.1`. Disable on `prefers-reduced-motion`.
- Default easing `cubic-bezier(0.16, 1, 0.3, 1)` ("easeOutExpo-ish"); default duration 0.6–0.8s for reveals; springs (`stiffness 260, damping 24`) for interactive elements.
- Every scroll-reveal animates once (no re-trigger on scroll-up). Stagger children 80–110ms.
- `prefers-reduced-motion: reduce` → all reveals become simple fades ≤200ms, parallax/scroll-driven transforms off, Lenis off. This must be tested, not assumed.
- Nothing may animate layout of the reading column while a user is reading (no shifting text).

### 6.2 Homepage hero choreography (the orchestrated moment)
On load, in sequence (t in seconds):
1. t=0.2 — eyebrow line ("From my kitchen in London") fades up.
2. t=0.5 — headline reveals word-by-word: each word translates up 26px with slight rotation settling to 0, 120ms stagger, Fraunces display-xl.
3. t=1.4 — supporting line + CTAs fade up.
4. t=1.6 — the featured-dish photograph (right side / behind on mobile) scales from 1.06→1.0 with a slow settle, blur placeholder resolving.
5. Continuous — 2 floating reel cards drift vertically (±10px, 5–6.5s loops, desynced) with mouse-parallax (depth 18/34px). On touch devices, drift only.
6. On scroll — the featured dish image expands toward full-bleed (border-radius 16→0, scale to fill) over the first ~80vh of scroll via `useScroll` + `useTransform`, then hands off into the "latest recipes" band. This is the "swell" moment; it must be scroll-position-driven, not time-driven.
Headline copy (owner-approved, editable in one config file): eyebrow `FROM MY KITCHEN IN LONDON`, headline `Honest food, cooked with love.` with "love." in terracotta.

### 6.3 Stamp animation
Where a `<Stamp>` first enters the viewport (recipe hero, card hover): scale 2.2→0.94→1.0 with rotation settling into its resting angle over 0.45s — an ink-press "thud". On card hover the stamp appears at 0.9 opacity; never animate more than one stamp at a time.

### 6.4 Micro-interactions
- Recipe cards: on hover, photo scales 1.0→1.04 (0.5s), stamp presses in, title underlines with a 2px terracotta rule drawing left→right.
- Primary buttons: magnetic — translate up to 3px toward cursor within a 40px proximity, spring back.
- Ingredient checkboxes: check with a 0.25s tick draw + item text strikes through and fades to `stone`.
- Marquee strip of dish names (13px letterspaced caps, `stone`) between hero and latest recipes, 18s loop, pause on hover.

### 6.5 Performance budget for motion
Motion must not cost the scores in §10. Transform/opacity only (no animated layout/filter properties), `will-change` sparingly, all scroll listeners passive/rAF-batched. If any animation and LCP conflict, LCP wins.

---

## 7. Page specs

### 7.0 Mobile-first mandate (applies to every page)

≥70% of traffic is mobile (Instagram in-app browser included). **Design and build every component at 390px first, then adapt up to desktop — never the reverse.** Specifics:

- **Test matrix:** 360px (small Android), 390px (iPhone), 768px, 1440px. Also verify inside the Instagram in-app browser (reduced viewport height, no install prompts, links must work without popups).
- **Touch:** all tap targets ≥44×44px; primary actions (cook mode, servings stepper, next-step) in the bottom half of the screen where thumbs live; swipe gestures in cook mode; no hover-dependent functionality anywhere (hover effects are enhancements with visible non-hover equivalents).
- **Homepage hero on mobile:** headline word-reveal is kept; the featured dish photo sits full-width beneath the headline rather than beside it; floating reel cards reduce to one, drift only (no mouse parallax); the scroll-swell of the dish still runs — it's the signature moment and works beautifully on touch scroll.
- **Recipe page on mobile:** the sticky desktop ingredients panel becomes a two-tab switcher (`Ingredients` / `Method`) pinned below the hero, plus a floating `Cook mode` pill bottom-right that's always reachable. Servings stepper stays visible at the top of the Ingredients tab.
- **Cook mode is a phone feature first:** full-screen, wake-lock, big tap zones, swipe navigation — spec §8 assumes a phone propped against the splashback; desktop is the adaptation.
- **Nav:** desktop inline nav collapses to a top-right menu button opening a full-screen sheet (flour bg, Fraunces items, staggered reveal per motion spec). No hamburger-with-drawer clichés from component libraries — bespoke, on-brand.
- **Performance on mobile networks:** the §10 budgets are measured on emulated mid-tier mobile (Lighthouse mobile preset, 4G). Reels never autoload on mobile — thumbnail + tap-to-play only. The marquee and all ambient motion must hold 60fps on a mid-tier phone; if in doubt, cut the effect on mobile rather than jank.
- **Typography:** body text never below 16px on mobile (also prevents iOS input zoom — set inputs to 16px), reading column padding ≥20px.

### 7.1 Home
Order: (1) Hero (§6.2) → (2) marquee strip → (3) Latest recipes: 3-up card grid (photo, place line, title, time/servings) with staggered reveal → (4) "The collection so far": horizontal scroll band of country chips with counts, linking to filtered index → (5) From the reels: 3 vertical reel cards (thumbnail + play, links to recipe pages not Instagram) → (6) Newsletter band: "Postcards from my kitchen — one email a month: new recipes, what I'm cooking, where it's from." single email field → (7) Footer (espresso bg, flour text: nav, Instagram, tiny stamp mark).

### 7.2 Recipes index (/recipes)
- Header: "All recipes" + live count ("A collection of 7, and counting").
- Controls row: search input (matches title, tags, place, "20 minutes" style queries against total time) + course filter chips (All/Starters/Mains/Snacks/Desserts/Bakes) + place dropdown (countries with counts). Filters combine; state in URL query params (shareable).
- Grid: 3-up desktop / 1-up mobile cards as §6.4. Sort: newest first; secondary toggle "quickest".
- Empty state: "Nothing in the collection matches that — yet." + reset button + 3 suggested recipes.

### 7.3 Recipe detail (/recipes/[slug])
Above the fold: split hero — left: place line, title (Fraunces display), excerpt, meta row (total time · difficulty inferred none→omit · `serves N` with stepper), CTAs `Cook mode` (primary) + `Watch the reel` (secondary, only if reel exists); right: hero photo with stamp overlay top-left.
Body, two-column desktop (stacked mobile):
- **Ingredients panel (sticky on desktop):** section-grouped, checkable; quantities re-render live from the servings stepper (round sensibly: 1 decimal max, fractions for common cooking amounts ½/¼/⅓/¾). Footer of panel: `Copy shopping list` + `Share` (§9). Reserve a full-width slot directly beneath for the phase-2 `Shop this recipe` button — ship it hidden behind a feature flag with a stub modal.
- **Method column:** numbered steps (Fraunces numerals in terracotta), grouped by section where present; steps with `timer_mins` render a `Start N min timer` chip (starts an in-page timer with a subtle completion chime + notification permission optional).
- **Yuri's note:** tinted `flour-deep` card with the notes content, only when present.
- Below: reel embed (lite-embed pattern — thumbnail + play, load iframe on click only), then "Next in the collection": prev/next recipe cards by number.

### 7.4 Bakes (/bakes)
The recipes index pre-filtered to `category: Bakes` with its own intro ("Bread, dough and patience.") — shares all index components. Nav includes it as a first-class item (baking audience is its own tribe). If zero bakes exist at launch, show a tasteful coming-soon with the shokupan reel thumbnail and newsletter capture.

### 7.5 My story (/about)
Editorial single column: portrait, ~300 words (owner supplies; placeholder marked `TODO_OWNER_COPY` — do not invent biography), the why of the collection, Instagram link, contact email, newsletter band. No contact form in V1 (mailto link).

---

## 8. Cook mode

Full-screen takeover from the recipe page (route state, not a new URL; Esc/back exits).
- One step at a time: step counter ("3 of 10"), section name if grouped, step text at ≥22px, relevant timer chip if present.
- Ingredient amounts referenced in the step are shown beneath it (match by ingredient item mention where straightforward; otherwise show a collapsible full-ingredients drawer).
- Navigation: large next/back tap zones (thumb-reachable), swipe on touch, arrow keys on desktop.
- `navigator.wakeLock` to keep the screen on (feature-detect; ignore failures).
- Timers keep running across steps; a running timer shows as a floating pill.
- Final step → "Cooked it!" screen: dish photo, `Share your result` (opens Instagram profile) and `Back to recipe`.
- Cook mode respects the servings scaler state it was opened with.

---

## 9. Shopping list

**Phase 1 (V1, build now).** From the ingredients panel:
- `Copy shopping list` — copies scaled, checked-aware list (unchecked items only if any are checked; otherwise all) as plain text grouped by section, with a first line `{Recipe title} — cookingwithyuri.com`.
- `Share` — Web Share API where available (falls back to copy), so mobile users send it to Notes/WhatsApp/partner.

**Phase 2 (do not build; architect for).** `Shop this recipe` button → modal: pick supermarket (Tesco / Sainsbury's / Ocado / Asda / Waitrose) → scaled ingredients handed to that retailer's basket via a bridge service — candidate integrations: Samsung Food (Whisk) shoppable-recipes publisher widget, or Pepesto API (developer API covering the UK big five). Implementation decision deferred to a spike after launch. V1 requirement: ingredients are already structured (`qty/unit/item`) exactly so this matching works; keep the ingredient parser strict.

---

## 10. SEO & performance

- **Recipe JSON-LD** on every recipe page (name, image, author "Yuri", datePublished, prepTime/cookTime/totalTime ISO-8601, recipeYield, recipeCategory, recipeCuisine from place.country, recipeIngredient[], recipeInstructions as HowToStep[], video object when reel exists). Validate against Google's rich-results test in CI (or at minimum a zod-checked generator with a unit test).
- Per-page metadata + OpenGraph; OG images generated at build: dish photo + title + stamp (satori/`next/og`).
- `sitemap.xml`, `robots.txt`, canonical URLs.
- Performance budget (mobile, Lighthouse): LCP ≤ 2.0s, CLS ≤ 0.05, TBT ≤ 150ms, Performance ≥ 95. Hero image `priority`, fonts preloaded + `font-display: swap` fallback metrics tuned, zero third-party JS except the analytics snippet and click-to-load reel embeds.
- Accessibility floor: WCAG AA contrast (check terracotta-on-flour usage — use `terracotta-deep` for text), full keyboard nav incl. cook mode, visible focus rings (2px terracotta offset), alt text required by the content schema (add `hero_alt` field; generate drafts from dish name + description for seed content).

---

## 11. Newsletter

Provider: Buttondown (simplest, generous free tier) unless owner states otherwise. Form posts via their API route; success state inline ("Check your inbox — first postcard coming soon."). Double opt-in on. Store nothing server-side ourselves.

---

## 12. Publishing workflow (write this into repo CLAUDE.md)

The repo's `CLAUDE.md` must document, for future Claude Code sessions:
1. The content schema (§4) and validation command.
2. **The publish routine** — when the owner says e.g. "New recipe: saganaki, notes below, photos in ~/Desktop/saganaki, reel is <url>":
   - Create `/content/recipes/saganaki.json` conforming to schema; write the excerpt in Yuri's established voice (warm, precise, romantic about place, never pretentious — study existing excerpts); parse ingredients into structured form; assign next collection `number`; set `place`.
   - Process photos: convert/resize hero to ≤2400px wide, strip EXIF GPS, save to `/public/images/recipes/saganaki/hero.jpg`.
   - Run build + schema validation locally; show the owner the rendered recipe (dev server) before committing.
   - Commit `feat(recipe): saganaki — No. 08`, push to `main` → Vercel deploys.
   - Remind the owner if `featured` should move to the new recipe.
3. Design-system guardrails: palette/type tokens are law; no new colours; one accent per view; motion spec §6 applies to any new component.
4. Never invent biographical or recipe content; ask the owner.

---

## 13. Build order

1. Scaffold: Next.js + Tailwind tokens + fonts + Lenis/Framer Motion setup + content pipeline (zod, loaders) + seed content import (incl. image download from Supabase URLs).
2. Recipe detail page (the money page) + cook mode + shopping list.
3. Recipes index + search/filters + Bakes.
4. Homepage incl. hero choreography.
5. About, 404, footer, newsletter.
6. SEO layer, OG image generation, performance pass to budget, accessibility pass, reduced-motion pass.
7. Deploy to Vercel, connect domain, write repo CLAUDE.md, final content QA with owner (incl. shepherd's/cottage decision).

Definition of done per page: matches this brief, passes the §10 budgets on the mobile preset, verified across the §7.0 test matrix (360/390/768/1440 + Instagram in-app browser), keyboard + reduced-motion verified. Every build check-in to the owner includes mobile screenshots first, desktop second.

---

## 14. Kickoff prompt (paste into Claude Code)

> Read BUILD_BRIEF.md and recipes.json in this folder in full before writing any code. Build V1 of cookingwithyuri.com exactly to the brief, following the build order in §13. Start with step 1 (scaffold + content pipeline + seed import) and show me the imported recipe data rendering in a bare list before moving to step 2. Flag anything in the brief that is ambiguous or technically problematic before working around it. Do not introduce colours, fonts, libraries, or features not in the brief.
