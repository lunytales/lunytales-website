# Luny Tales · Technical handbook

[Español](PROJECT_HANDBOOK.es.md) · [Setup](../README.md) · [Contribution and release workflow](../CONTRIBUTING.md)

The `main` branch of [lunytales/lunytales-website](https://github.com/lunytales/lunytales-website) holds the current source and documentation. [lunytales.com](https://lunytales.com/) is the public domain. LUNY-008 closes active development and leaves the approved website in maintenance.

## Product and languages

- **Luny Tales** is the website brand. The `/` and `/en/` homepages share the layout, components, Luny artwork, and motion system.
- **Cuentos Luna** is the free Alexa skill available in Spanish. Its CTA opens the Quick Link in `SITE_CONFIG.alexaActivationUrlEs` in a new tab. The original voice command is in `SITE_CONFIG.alexaVoiceCommandEs`. The CTA's accessible label announces the new tab.
- **Luna Stories** is the upcoming English-language skill. The hero bubble says “Coming to Alexa...” and “Coming soon in English” is static availability text without an activation link or English voice command. “How it works” goes to `/en/#como`, whose instructions refer to Cuentos Luna in Spanish. The English FAQ and metadata also reflect upcoming availability.
- The digital book remains a commercial product. Each language selects its own Hotmart checkout and PDF demo in `src/config/site.ts`. The purchase section is addressable at `#comprar`.

The `src/i18n/es.ts` and `src/i18n/en.ts` dictionaries are paired. `src/i18n/index.ts` checks types, keys, and array shape, including nested objects. Update both dictionaries for shared keys and run type checking and the build. Legal pages and SEO landings keep their own content in their Astro files. The layout sets the document language and pairs each route with its counterpart.

## Architecture and routes

Astro 5.18.1 generates static HTML into `dist/` using `astro.config.mjs`. The lockfile pins dependencies, including Bootstrap 5.3.8, GSAP 3.15.1, and `@astrojs/sitemap`. Client JavaScript is in `src/scripts/` and `public/assets/js/`. Compiled bundles are served from `/_astro/`.

| Area | Source |
| --- | --- |
| Shared shell, navigation, footer, resources, and cookies | `src/layouts/SiteLayout.astro`, `public/assets/js/` |
| Homepages and hero composition | `src/components/HomePage.astro`, `HeroLayout.astro`, and `HeroDialogue.astro` under `src/components/` |
| Cards and FAQ | `src/components/StoriesCards.astro`, `src/components/FaqSection.astro` |
| Shared text and public configuration | `src/i18n/`, `src/config/site.ts` |
| Canonical URLs, alternates, previews, and JSON-LD | `src/lib/seo.ts`, `src/lib/structured-data.ts`, `src/pages/robots.txt.ts` |
| Styles | Local Bootstrap, `public/styles.css`, and homepage modules under `src/styles/` |
| Versioned media | `public/assets/`, including artwork, icons, and PDF demos |
| Tests and CI | `tests/`, `.github/workflows/deploy.yml` |

| Page | Español | English |
| --- | --- | --- |
| Home | `/` | `/en/` |
| FAQ | `/faq/` | `/en/faq/` |
| Privacy | `/privacy/` | `/en/privacy/` |
| Terms | `/terms/` | `/en/terms/` |
| Bedtime stories landing | `/3-cuentos-para-dormir/` | `/en/3-minute-bedtime-stories/` |

The ten routes use trailing slashes and canonicals on the public domain, with ES, EN, and `x-default` alternates. The homepage and landing graphs include `Organization`, `WebSite`, and `CreativeWorkSeries`. The FAQ pages emit `FAQPage`. `/sitemap.xml` is a copy of the generated index, which links straight to URL files. `/lunytales-v2` and its trailing-slash version use 301 redirects from `public/_redirects` and are excluded from the sitemap. Cloudflare Pages serves Astro's bilingual `404.html` for missing routes and resources.

## Responsive behavior and artwork

- The shell loads local Bootstrap followed by `public/styles.css`. The homepage adds `hero-motion.css`, `hero-mobile.css`, and `hero-ambient.css`. `home-section-motion.css` applies entrance transforms to marked elements on the two homepages.
- The hero uses the viewport space below the navigation. `public/assets/js/nav.js` updates `--hero-nav-height` with `ResizeObserver`. The compact and two-column compositions respond to width, height, orientation, aspect ratio, and pointer type. The hero can grow to fit its content.
- `cuentos-luna-hero.svg` is the ES logo and `luna-stories-hero.svg` is the EN logo. They share the same slot. CSS scales the English SVG independently of GSAP on tablet and desktop.
- `hero-bg.webp` and `hero-bg-mobile.webp` maintain the ambient background with `cover`. The scene uses `mascota-hero-es-{352,512,768,1022}.webp` with `srcset` and `sizes`, reserved dimensions, and priority loading alongside the logo. FAQ pages use `luny-faq-{512,768,1024}.webp`.
- Timo, Galen, and Lira covers have 384, 640, and 1100 px variants and lazy loading. The demos are `public/assets/demo/demo.pdf` and `public/assets/demo/demo_eng.pdf`. Commit the SVGs and WebP sizes needed to rebuild the site from a clone. When replacing media, verify references, proportions, transparency, and framing in both languages. Keep reserved dimensions and variants appropriate to rendered sizes.

## Motion and accessibility

GSAP comes from the package pinned in the lockfile. The entrances progressively enhance complete HTML. Styles, static layouts, links, and text remain usable with JavaScript disabled.

### Hero entrance

`HomePage.astro` prepares the entrance before painting when motion is enabled and time remains in the 420 ms budget from navigation. The logo and mascot are decoded before starting `src/scripts/hero-motion.ts`. The logo and Luny lead, followed by the bubble. The H1, description, and CTAs follow, with staggered CTAs in the compact layout. A late or failed load reveals the final composition. Interaction immediately reveals the CTAs. Reduced motion shows the final composition.

### Ambient sky

`HeroAtmosphere.astro` defines stars, dust, bokeh, and a shooting star above the static background. The full sky includes seven glints, 24 dust particles, five bokeh lights, and one shooting star. CSS controls the layers and density by viewport. `hero-ambient-loader.ts` waits for page load and the end of the hero entrance. `hero-ambient.ts` plays while the hero is visible and the tab is active. The pause and resume button controls this loop during the visit. Reduced motion disables the ambient timelines and leaves the backdrop visible.

### Lower sections

`home-section-motion-loader.ts` waits for initial page load and proximity to a marked section. It imports `home-section-motion.ts` along with ScrollTrigger from the existing GSAP package. The homepages use `data-motion-section` and `data-motion` markers. `StoriesCards` marks its elements through its `motion` prop. Landings render static cards and secondary pages omit the loader.

- **Discovery**. The heading rises, the four cards stagger with alternating rotations and a small elastic expansion, and their supporting notes follow.
- **Stories**. The cards stagger, their illustrations open with diagonal masks and return to their natural scale, and the title and description follow. The book CTAs have their own entrance as they approach the viewport. Existing image clipping keeps the expanding artwork inside its card.
- **How it works**. The desktop cards enter from the left, bottom, and right. Icons and text animate independently. Mobile uses a vertical movement for each card.

ScrollTrigger plays each entrance once per visit. Desktop groups cards by row. Tablet groups Discovery in pairs and activates the other sections individually below the desktop breakpoint. Mobile activates cards as they approach the viewport. Content already visible at initialization stays visible. Anchors, focus, and rapid scroll jumps reveal the final state immediately. Contexts restore styles and clean up when media conditions change, the page is left, or reduced motion is enabled. Scroll and scroll restoration remain native.

### Accessible controls

The layout provides a skip link to `#main` that preserves the route and query and moves focus. Anchor navigation, visible focus, new-tab labels, the sky control, and the document language are part of review. The decorative sky is hidden from assistive technology. Verify keyboard access, reduced motion, and content with JavaScript disabled when changing motion.

LUNY-008 acceptance measured **0.76 kB gzip** of additional entry JavaScript and **20.0 kB gzip** deferred. Across 24 cold-cache lab loads at 100 ms latency and 1.6 Mb/s download, median LCP changed by −24 to +20 ms against LUNY-007 and CLS was 0. The mobile lab used 4× CPU throttling.

## Public configuration and analytics

`src/config/site.ts` owns the origin, paths, Quick Link, checkout, and temporary public GA4 identifier `G-8RCWV9MWFQ`. `astro.config.mjs` uses the same origin for the sitemap. A local build and test setup requires Git, Node, npm, and Playwright browsers for browser tests. Building works without local configuration files or vendor credentials.

| Signal | Effect |
| --- | --- |
| `PUBLIC_DEPLOY_ENV=preview` or `staging`, `PUBLIC_IS_STAGING=true`, or `CF_PAGES` on a non-main branch | Preview with `noindex,nofollow` and `Disallow: /`. |
| `PUBLIC_DEPLOY_ENV=production` with no active staging signals | Meta `index,follow` and robots `Allow: /`. |
| Optional `PUBLIC_ASSET_VERSION` | Cache suffix for `styles.css` and the public scripts that use it. Astro bundles carry a hash. |

`consent.js` defers GA4 and Meta until acceptance. Withdrawal discards pending events, revokes Meta consent, and disables GA4. Consent state syncs across same-origin tabs. With `trackingGate: true`, checkout and demo events also require `?track=1`. Both demos report `ViewDemo`. Staging flags govern indexing. Separating analytics properties by environment remains pending. Public values and `PUBLIC_*` variables are exposed to the browser.

## Tests and integration

The [README](../README.md) gives the full setup for a fresh clone. `tests/site-smoke.test.mjs` covers the ten routes, SEO, sitemap, robots, 404s, links, mocked consent, the skip link, and the hero. `tests/home-section-motion.test.mjs` covers the motion lifecycle, viewport grouping, cleanup, late and failed loads, keyboard, anchors, fast jumps, reduced motion, and route scoping. `npm run test:smoke` runs both files in Chromium by default. `npm run test:motion` runs the motion suite alone. Set `MOTION_BROWSERS=chromium,firefox,webkit` to extend that suite locally. `SMOKE_BASE_URL` selects the server and `SMOKE_STAGING=1` asserts the preview policy.

GitHub Actions runs `npm ci`, type checking, and production and preview builds with 19 Chromium checks each. The main workflow also runs after merge. CI still installs Node 20 for npm commands. Use Node 24 LTS for new local setups and check the alignment item below before changing CI or Pages.

## Infrastructure and deployment

Cloudflare Pages deploys automatically from `main` and creates previews for enabled branches. GitHub Actions validates builds. To reproduce the build setup, connect the repository, select `main` for production, run `npm run build` from the root, and serve `dist/`. The Luny Tales Cloudflare account holds project integration, build image, per-environment variables, DNS, domain, and header settings. Cloudflare provides the public domain proxy and TLS. Confirm the effective settings in that account before migrating or recreating the project. [Pages build image](https://developers.cloudflare.com/pages/configuration/build-image/)

The `www.lunytales.com` 301 is configured in Cloudflare Single Redirects. It sends HTTP and HTTPS to `https://lunytales.com` while preserving the path and query string. [Applied rule and HTTP evidence](LUNY-GROWTH-001.md)

Local builds only need repository and npm registry access. Record variable names and what access is required. GitHub publishing requires branch and PR privileges. Cloudflare access is needed to administer Pages and DNS. Alexa, Hotmart, GA4, and Meta console access is specific to verifying or changing those services. Keep credentials in provider authentication or the authorized secrets manager.

For a release, check `CI Checks` and `Cloudflare Pages` on the exact PR SHA. Use the branch alias for review and the immutable URL from the check to verify a specific deployment. Verify that the preview blocks indexing. After merge, verify the Pages check for the new main SHA, both public homepages, built assets, and smoke tests with mocked analytics. For a confirmed regression, open a revert PR for the integrated commit and verify the resulting deployment. [Contribution and release workflow](../CONTRIBUTING.md)

## Maintenance items

| Item | Verified state and next check |
| --- | --- |
| Node and CI tooling | GitHub Actions installs Node 20 for npm and reports retirement of the `checkout@v4` and `setup-node@v4` action runtime. Align to Node 24 LTS in a separate change after confirming the Pages image and `NODE_VERSION`. [Node support](https://nodejs.org/en/about/previous-releases) · [Actions runtime](https://blog.github.com/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/) |
| Root Pages alias | On December 3, 2026, `lunytales-website.pages.dev` returned 200 with the canonical pointing to lunytales.com. A permanent redirect preserving paths and queries remains pending. Keep preview aliases independent. [pages.dev redirect](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/) |
| Analytics | Confirm the final GA4 property, isolate preview and production, and verify event delivery with vendor accounts. The website privacy notice is a Product decision. |
| Dependencies | The December 3, 2026 `npm audit` reported six affected packages, including Astro and transitive dependencies. The public artifact consists of static HTML and assets without an Astro server runtime. Recheck findings and build and development exposure before upgrading. [Historical assessment](LUNY-001A.md) |
| Edge policies | The observed homepage sends HSTS, `X-Frame-Options`, and `Permissions-Policy`. A homepage CSP remains pending a separately authorized check of first- and third-party scripts. |
| Legacy media | `public/assets/img/` retains earlier artwork, including `logo2.svg` and `hero-title-en.svg`. Check external references, direct access, and caching before removing those files. |
| Physical devices | The Quick Link can be checked over HTTP. Opening the live skill requires a linked Alexa app or device. Responsive and motion measurements for this closeout use automated browsers. |

[LUNY-001A](LUNY-001A.md) preserves earlier audit evidence. This handbook describes current operation.
