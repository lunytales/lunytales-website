# Luny Tales Website — Project Handbook

This document is the technical source of truth for the `lunytales-website` repository.
It is intended for engineers maintaining, extending, or migrating the site.

## 1) Project Scope

- Product: Luny Tales marketing website (Spanish + English) built with Astro.
- Production domain: `https://lunytales.com` (root domain).
- Output mode: static site generation (`output: "static"`).
- Rule: never edit `dist/` manually.

## 2) Technology Stack

- Runtime: Node.js (CI uses Node 20).
- Framework: Astro `^5.18.1`.
- Styling:
  - Bootstrap `^5.3.8` (installed via npm, self-hosted from built assets).
  - Custom global CSS in `public/styles.css`.
- Client scripts: vanilla JavaScript in `public/assets/js/`.
- SEO sitemap integration: `@astrojs/sitemap`.
- CI/CD: GitHub Actions (CI checks) + Cloudflare Pages deployments.
- Hosting: Cloudflare Pages (production from `main`, previews from non-main branches).

## 2.1) Edge Infrastructure (Cloudflare)

This configuration is operational (outside the repository) and must be preserved:

- Domain traffic proxied through Cloudflare (orange-cloud proxy enabled).
- HTTPS enforced at edge level for all requests.
- TLS and edge cache handled by Cloudflare in front of Cloudflare Pages origin.

Domain mapping note:

- `lunytales.com` is connected as a custom domain in Cloudflare Pages.
- Authoritative DNS is managed in Cloudflare.
- All public traffic is expected to pass through Cloudflare proxy (orange cloud).

Verification commands:

```bash
curl -I https://lunytales.com/
curl -I https://www.lunytales.com/
curl -I https://lunytales.com/styles.css
curl -I https://lunytales.com/assets/img/mascota.webp
```

Expected outcomes:

- `https://lunytales.com/` returns `200`.
- The intended `www` redirect preserves the path and query string. See [LUNY-001A](LUNY-001A.md) for observed HTTP behavior and the pending Cloudflare configuration.
- Static assets return `200`.
- Response headers show Cloudflare presence (`server: cloudflare`, `cf-ray`).

Note: these settings are not controlled by Astro code. If behavior changes, review Cloudflare dashboard and DNS first.

## 3) Repository Layout

```text
.
├── .github/workflows/deploy.yml
├── astro.config.mjs
├── docs/
│   ├── PROJECT_HANDBOOK.md
│   └── PROJECT_HANDBOOK.es.md
├── public/
│   ├── styles.css
│   ├── favicon.ico
│   └── assets/
│       ├── demo/
│       ├── favicon/
│       ├── icons/
│       ├── img/
│       └── js/
├── src/
│   ├── components/
│   │   ├── HomePage.astro
│   │   └── StoriesCards.astro
│   ├── config/site.ts
│   ├── i18n/
│   ├── layouts/SiteLayout.astro
│   ├── lib/
│   └── pages/
└── README.md
```

## 4) Route Map

Primary routes:

- `/` (Spanish home)
- `/en/` (English home)
- `/privacy/`
- `/terms/`
- `/en/privacy/`
- `/en/terms/`
- `/faq/`
- `/en/faq/`
- `/3-cuentos-para-dormir/` (SEO landing ES)
- `/en/3-minute-bedtime-stories/` (SEO landing EN)

Infrastructure routes:

- `/robots.txt` from `src/pages/robots.txt.ts`
- `/sitemap.xml` is a build-time copy of `sitemap-index.xml`.
- `404.html` is the bilingual Cloudflare Pages fallback.
- `/lunytales-v2/` legacy redirect to `/` managed via `public/_redirects`

Robots discovery:

- `/robots.txt` currently allows full crawling (`Allow: /`) in production.
- It also advertises sitemap discovery with `Sitemap: https://lunytales.com/sitemap.xml`.

## 5) Configuration Model

Single source for project-level settings:

- `src/config/site.ts`

Important keys:

- `IS_STAGING` from staging/preview environment signals (`PUBLIC_IS_STAGING`, preview context).
- `SITE_CONFIG.origin` (`https://lunytales.com`).
- `SITE_CONFIG.hotmartUrlEs` (Spanish checkout).
- `SITE_CONFIG.hotmartUrlEn` (English checkout).
- `SITE_CONFIG.paths.*` (all canonical paths and key assets).
- `SITE_CONFIG.trackingGate`.

Utility:

- `toHref(path)` normalizes internal links (`""` -> `"./"`).

## 6) i18n Architecture

Files:

- `src/i18n/es.ts`
- `src/i18n/en.ts`
- `src/i18n/index.ts`

Guardrails:

- Build fails if ES/EN dictionary parity breaks.
- Validation enforces:
  - missing/extra keys,
  - type mismatches,
  - array length mismatches,
  - key mismatch inside array object items.

## 7) SEO and Structured Data

SEO generator:

- `src/lib/seo.ts`

Sets:

- canonical URL,
- hreflang alternates (`es`, `en`, `x-default`),
- OG/Twitter meta,
- robots meta from staging flag.

Structured data:

- Built in `src/lib/structured-data.ts`
- Injected in `src/layouts/SiteLayout.astro` with JSON-LD script tags.
- Current graph includes `Organization`, `WebSite`, and `CreativeWorkSeries`.

Sitemaps:

- `@astrojs/sitemap` generates `sitemap-index.xml` + `sitemap-0.xml`.
- `astro.config.mjs` excludes legacy `/lunytales-v2/` from generated sitemap entries.
- The build publishes the same index at `/sitemap.xml` as the stable entrypoint.

Public sitemap entrypoint:

- `https://lunytales.com/sitemap.xml` is the public entrypoint consumed by crawlers.
- The index references the URL sets generated by `@astrojs/sitemap` directly.
- Sitemap entries use final canonical URLs on the production hostname.
- Legacy redirect routes (for example `/lunytales-v2/`) are intentionally excluded.

## 8) Styling and Bootstrap Loading Order

Source of truth for shell and CSS order:

- `src/layouts/SiteLayout.astro`

Current order in built HTML:

1. Local Bootstrap CSS asset (`/_astro/bootstrap.min.*.css`)
2. Custom stylesheet (`/styles.css?...`)

This order is intentional so custom button/theme rules in `public/styles.css` override Bootstrap defaults.

Bootstrap JS:

- Loaded locally from npm build asset (`/_astro/bootstrap.bundle.min.*.js`).
- No Bootstrap CDN references remain in source or built output.

## 9) Tracking and Consent

Files:

- `public/assets/js/consent.js`
- `public/assets/js/tracking.js`

Behavior:

- GA4 and Meta require consent to load their tags and record a page view.
- When `SITE_CONFIG.trackingGate` is enabled, checkout and demo events also require `?track=1`. Both demos use `ViewDemo`.
- Withdrawal discards pending Meta events, revokes Pixel consent, and disables GA4. The state synchronizes across same-origin tabs.
- `G-8RCWV9MWFQ` is the temporary GA4 identifier set by `7b638cd` for production validation. Product must confirm the destination property before it changes.

## 10) CI/CD Pipeline

Workflow:

- `.github/workflows/deploy.yml`

Pipeline steps:

1. Checkout and `npm ci`
2. `npm run check` and Chromium setup
3. Build and smoke-test production and preview modes on Astro Preview

The smoke tests cover all ten public pages, both PDFs, sitemap, robots, 404 responses, skip navigation, and consent in Chromium with mocked vendors. They also verify Alexa availability by language, book links, responsive layout, and motion controls. GitHub Actions handles CI. Cloudflare Pages handles deployments.

## 11) Asset Strategy

- Static assets are under `public/assets/...`.
- Both homepages share the hero, responsive background (`hero-bg.webp`, `hero-bg-mobile.webp`), and Luny variants (`mascota-hero-es-{352,512,768,1022}.webp`).
- Each homepage displays its official skill SVG in the same hero slot. The Spanish homepage uses `cuentos-luna-hero.svg` and the English homepage uses `luna-stories-hero.svg`.
- CSS enlarges the Luna Stories SVG within that slot on tablet and desktop. The sizing is independent of the GSAP entrance.
- Demo PDFs:
  - ES: `assets/demo/demo.pdf`
  - EN: `assets/demo/demo_eng.pdf`
- Checkout by locale:
  - ES: `SITE_CONFIG.hotmartUrlEs`
  - EN: `SITE_CONFIG.hotmartUrlEn`

## 12) Key Shared Components

- `src/layouts/SiteLayout.astro`: head/nav/footer/cookie/tracking shell.
- `src/components/HomePage.astro`: shared home structure, SEO, and hero. The hero loads GSAP for the intro and supports pause and reduced motion for the ambient sky.
- The Cuentos Luna Quick Link and original Spanish voice command are in `src/config/site.ts`. The English speech bubble previews Luna Stories. The homepage shows the noninteractive status “Coming soon in English” and links “How it works” to instructions for the live Spanish skill.
- `src/components/StoriesCards.astro`: reusable stories cards block (optional heading control).
- `src/components/FaqSection.astro`: shared FAQ section for ES/EN (topic nav, anchors, and accordions).

## 13) Change Guide

| Change needed | Primary file(s) |
| --- | --- |
| Canonical origin / global flags | `src/config/site.ts` |
| SEO meta behavior | `src/lib/seo.ts` |
| Structured data | `src/lib/structured-data.ts` |
| Shared layout behavior/scripts | `src/layouts/SiteLayout.astro` |
| Home/SEO cards presentation | `src/components/HomePage.astro`, `src/components/StoriesCards.astro` |
| ES/EN content strings | `src/i18n/es.ts`, `src/i18n/en.ts` |
| Global styling | `public/styles.css` |
| Robots/sitemap endpoint behavior | `src/pages/robots.txt.ts`, `astro.config.mjs` |
| Deploy checks | `.github/workflows/deploy.yml` |

## 14) Release Checklist

- `npm run build` passes.
- i18n parity validation passes.
- No manual changes in `dist/`.
- No hardcoded outdated domain/path values.
- No Bootstrap CDN references in source/build.
- Smoke-test routes/assets remain green in CI.
- Canonical, hreflang, robots, and sitemap outputs are production-correct.

## 15) Operational Notes

- Keep commit messages and code comments in professional English.
- Keep commits atomic and Conventional Commit compliant.
- Keep `/lunytales-v2/` redirect until all legacy external links are fully migrated.

## 16) Hosting Topology

Deployment flow:

- Astro build → Cloudflare Pages deployment pipeline → Cloudflare Pages origin → Cloudflare edge cache → end user


## 17) Post-Migration Cleanup Decisions

- Hosting cutover is completed: `https://lunytales.com` now runs on Cloudflare Pages.
- `public/CNAME` was removed because domain binding is managed directly in Cloudflare Pages.
- `.github/workflows/deploy.yml` was retained as CI checks, but GitHub Pages publishing was removed.
- `public/_redirects` remains the source of truth for legacy route redirects (including `/lunytales-v2/`).


## 18) FAQ and navigation updates (2026-03)

- FAQ was removed from home and consolidated as dedicated pages:
  - ES: `/faq/`
  - EN: `/en/faq/`
- Footer now includes locale-aware FAQ links (ES/EN).
- Home header now includes FAQ as a supporting navigation link:
  - ES: `Preguntas frecuentes`
  - EN: `FAQ`
- FAQ copy, topic navigation anchors, and ES/EN editorial consistency were refined.
- LUNY-007 product names: `Luny Tales` is the brand, `Cuentos Luna` is the live Spanish-language skill, and `Luna Stories` is the upcoming English-language skill.
- Branch QA policy: always use the stable Cloudflare Pages branch alias URL (`https://<normalized-branch>.lunytales-website.pages.dev`) for ongoing review; avoid hash-specific deploy URLs as the primary QA link.

## 19) FAQ hero and visual alignment (2026-03)

- FAQ hero was aligned with the latest home hero visual language:
  - same background treatment
  - same overlay/gradient approach
  - responsive composition tuning for desktop/tablet/mobile
- Relevant FAQ hero assets:
  - `public/assets/img/luny-faq.png`
  - `public/assets/img/hero-bg.jpg` (shared background)

## 20) Home hero update and frontend maintainability (2026-03)

- Home hero was updated with:
  - new background treatment
  - new Luny hero asset
  - CSS overlay to improve text legibility without flattening the atmosphere.
- Approved frontend maintainability cleanup (`codex/frontend-cleanup` branch):
  - scoped home hero styles to prevent global bleed
  - removed unused assets and dead imports.
- Operational note: this cleanup is documented as a maintenance track and should be validated again before final integration if it is not yet in `main`.


## 21) Performance, accessibility, and edge security hardening (2026-03-28)

Implemented scope:

- Home/hero performance:
  - LCP optimization centered on the hero mascot `<img>`.
  - Responsive mascot delivery with WebP variants and tuned loading priority.
  - Hero visual design preserved while reducing mobile transfer overhead.
- Story covers optimization:
  - Added responsive variants for `timo`, `galen`, and `lira`.
  - `src/components/StoriesCards.astro` now uses `srcset`/`sizes` to avoid overserving 1100px originals on mobile.
- Accessibility pass:
  - Improved touch targets in mobile footer legal links and cookie preferences trigger.
  - Contrast tuned in cookie banner and responsive nav hierarchy softened.

Cloudflare edge operations:

- Security headers are managed at edge level (Cloudflare), not in Astro source:
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `X-Frame-Options: SAMEORIGIN`
  - `Permissions-Policy: geolocation=(), microphone=(), camera=()`
- Cloudflare Managed `robots.txt` content-signal injection was disabled.
  - Public `robots.txt` is standards-only (`User-agent`, `Allow`, `Sitemap`).

Repository cleanup in this round:

- Removed orphan hero image variants no longer referenced by source templates:
  - `public/assets/img/mascota-512.webp`
  - `public/assets/img/mascota-768.webp`
  - `public/assets/img/mascota-1024.webp`
  - `public/assets/img/mascota-en-512.webp`
  - `public/assets/img/mascota-en-768.webp`
  - `public/assets/img/mascota-en-1024.webp`

Status snapshot:

- Security headers grade reported in current operations review: `A`.
- Home Lighthouse is currently in the high range after this performance pass (exact score varies by run conditions).

Deliberate deferrals / tradeoffs:

- `Content-Security-Policy` intentionally deferred to a dedicated hardening phase to avoid accidental breakage of third-party resources.
- No aggressive CSS refactor in this round.
- CSS order intentionally kept stable (`bootstrap` first, `styles.css` second) to preserve approved CTA brand styling.


Round closure decision (end of this technical pass):

- LCP discovery/priority and heading-order issues were addressed successfully in this round.
- Remaining primary performance debt is still unused CSS / Bootstrap payload.
- That debt is explicitly deferred to a separate future phase.
- No further low-return micro-optimizations should be applied in this phase to avoid visual regressions and keep focus on marketing execution.

## 22) Protected main workflow (2026-04)

- `main` is now treated as a protected branch operationally.
- All work should start from a non-main branch such as `feature/*`, `fix/*`, `chore/*`, or `docs/*`.
- All merges into `main` should happen through pull requests.
- `CI Checks` in `.github/workflows/deploy.yml` runs on pushes to `main` and pull requests targeting `main`; a failing run should block merge.
- Branch QA should continue to use the stable Cloudflare Pages branch alias URL (`https://<normalized-branch>.lunytales-website.pages.dev`).
- GitHub actions in this repository are currently executed by the `menciajoel` account inside the `lunytales` repository context.
