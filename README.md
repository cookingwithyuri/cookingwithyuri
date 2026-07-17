# Cooking with Yuri

The permanent home of the Cooking with Yuri food brand — a premium, editorial recipe library where every recipe is tied to a place. See `BUILD_BRIEF.md` for the full product spec and `CLAUDE.md` for the publishing workflow.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build (also validates content) |
| `npm run validate` | Fast content-only schema validation |
| `npm run test` | Unit tests (JSON-LD generator, etc.) |
| `npm run lint` | ESLint |
| `npm run import:seed` | One-time seed import from `recipes.json` (already run for V1) |

## Publishing a recipe

See `CLAUDE.md` — the short version is: add `content/recipes/<slug>.json` + `public/images/recipes/<slug>/hero.jpg`, run `npm run validate`, preview with `npm run dev`, then commit and push.

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

- `BUTTONDOWN_API_KEY` — required for the newsletter form to actually subscribe people.
- `NEXT_PUBLIC_SITE_URL` — the production domain, used for canonical URLs, sitemap, and JSON-LD.

## Deployment

Connected to Vercel, auto-deploys on push to `main`. Preview deploys on PRs.
