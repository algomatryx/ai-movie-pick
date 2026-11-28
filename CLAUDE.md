# AI Movie Picks

Free AI movie recommendation web app. The user describes what they want, picks a
genre + mood + count, and gets movie cards (title, year, genre, rating, 2 cast,
one-sentence reason, Trailer / Where to watch / IMDb links).

- **Live:** https://ai-movie-pick.vercel.app/ (Vercel, auto-deploys on push to `main`)
- **Repo:** https://github.com/algomatryx/ai-movie-pick (`origin`). The old
  mofizul21 repo was deleted; don't push there.
- **Credits (footer):** Made with ♥ by Algo Matryx (algomatryx.com) · Concept by Mofizul (mofizul.com)

## Stack

**Not Next.js.** Single Vite project at the repo root (no separate backend/frontend folders):

- **Frontend:** Vite 8 + React 19 + TypeScript + Tailwind v4 + shadcn/ui (radix-nova preset, `cn` package), lucide icons
- **API:** Vercel serverless function `api/recommend.ts` (Web `Request`/`Response`,
  `export async function POST`). No Express (removed on purpose: one endpoint).
- **AI:** LangChain (`@langchain/openai`) → OpenAI `gpt-5.4-nano` (chosen Nov 2026: ~4x cheaper and 2x faster than gpt-5.4-mini with similar picks; avoid gpt-5-nano, which burns thousands of reasoning tokens), structured output via zod
- **Rate limit:** 3 requests / IP / rolling 24h. Upstash Redis on Vercel, in-memory fallback locally

## Layout

```
api/recommend.ts          POST /api/recommend: validate → rate limit → LangChain → JSON
server/langchain.service.ts  prompt + ChatOpenAI model + withStructuredOutput
server/movie.schema.ts    zod schema for model output (fields must be .nullable(), not .optional())
server/rate-limit.ts      Redis/memory store, RateLimit-* headers, client IP
src/App.tsx               page layout: top bar, hero, form, results, FAQ, footer, JSON-LD
src/components/           recommendation-form, movie-card(+skeleton), faq-section, theme-toggle, ui/ (shadcn)
src/content/site.ts       SITE facts + FAQ + structuredData(): single source for visible FAQ AND JSON-LD
src/lib/api.ts            fetch /api/recommend (same origin), RateLimitError
src/lib/theme.ts          light/dark/system theme (hydration-safe)
src/entry-server.tsx      SSR entry used only at build time
scripts/prerender.mjs     injects rendered HTML into dist/index.html (SEO/AEO/GEO)
vite.config.ts            `@` alias + dev plugin that runs api/*.ts locally + loads .env into process.env
public/                   robots.txt, sitemap.xml, llms.txt, site.webmanifest, og-image.png, icons
```

## Commands

- `npm run dev`: http://localhost:5173, runs the UI **and** `/api/*` (via the Vite plugin). No separate server.
- `npm run build`: `tsc -b` → client build → SSR build → prerender into `dist/index.html`
- `npm run lint`: oxlint (the 2 `only-export-components` warnings in `src/components/ui/` are normal shadcn)
- Push/deploy: `gh auth switch -u algomatryx && git push` (several gh accounts are logged in)

## Environment variables

`.env` at the root (gitignored, never commit; the repo is **public**). See `.env.example`.
- `OPENAI_API_KEY` (required). Set in Vercel too.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (or Vercel's `KV_REST_API_URL` / `KV_REST_API_TOKEN`):
  needed on Vercel for the daily limit to be reliable (serverless memory isn't shared).
- Never prefix secrets with `VITE_` (that bundles them into browser JS).

## Conventions & decisions

- API error messages are user-facing and friendly (`describeAiError` in `api/recommend.ts`): missing key →
  "AI API key is not set up yet", 401 → invalid key, 429 → busy/out of credits, timeout. Errors and
  invalid requests do **not** consume the daily quota.
- Request validation (zod): userPrompt 1–500 chars, genre/mood 1–50, count 1–10. UI offers counts 2/4/6/8/10 (default 4).
- Keep model output small (token cost): reason ≤ 20 words, max 2 cast, no per-movie mood.
- Server code uses relative imports **with `.js` extensions** (ESM on Vercel); typechecked by `tsconfig.server.json`.
- SEO/AEO/GEO: page is prerendered; JSON-LD (WebSite, WebApplication, Organization, Person, FAQPage) is rendered
  from `src/content/site.ts`. When changing FAQ/features, edit that file so the visible page and schema stay in sync.
  If a custom domain is added, update the URL in `src/content/site.ts`, `index.html`, `public/robots.txt`,
  `public/sitemap.xml`, `public/llms.txt`.
- Theme: real dark mode via `.dark` class + `color-scheme` meta (stops browsers force-darkening the page).
- Commit messages end with the Claude co-author line; `.env` must never be staged.
