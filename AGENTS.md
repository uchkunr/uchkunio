# AGENTS.md

Guidance for anyone working in this repository, human or agent. Claude Code loads this file through `CLAUDE.md` (`@AGENTS.md`). Task-specific runbooks live in `.agents/skills/` and load on demand.

## Project

`uchkun.io` is the personal site and engineering blog of Uchkun Rakhimov, a backend engineer based in Tashkent. It is an Astro 7 site deployed to Vercel. Content is Markdown in the repo. There is no database, no auth, no runtime API, and no required environment variables.

| Layer | Choice |
| --- | --- |
| Framework | Astro 7 (`output: "server"`, every route prerendered) |
| UI | Tailwind CSS v4 plus hand-written CSS in `src/styles/global.css`. No client framework: all interactivity is vanilla TypeScript in Astro `<script>` tags |
| Fonts | Jost (Latin + Cyrillic) via Astro `fonts` config (Google provider, self-hosted at build). Code uses the system monospace stack |
| Language | TypeScript, `astro/tsconfigs/strict` |
| Package manager | **pnpm** (never npm, yarn, or bun) |
| Hosting | Vercel via `@astrojs/vercel` |
| OG images | Satori + sharp, generated at build time |
| Diagrams | rough.js + Excalidraw Virgil font (SVG paths), generated via `scripts/sketches/` |

## Commands

```bash
pnpm install                  # install from pnpm-lock.yaml
pnpm dev                      # dev server on http://localhost:4321 (runs in the background)
pnpm astro dev stop           # stop the background dev server
pnpm astro dev logs           # read dev server logs
pnpm build                    # production build; the primary verification gate
pnpm preview                  # serve the production build locally
pnpm sketches                 # generate all sketches into public/sketches/
pnpm sketches <prefix>        # generate only sketches whose key starts with <prefix>
pnpm sketches:preview [pref]  # render PNG previews into <os tmpdir>/sketches-preview
```

There is no test suite, linter, or type-check script. `pnpm build` validates every post against the Zod content schema, prerenders every route, generates OG images, RSS, and sitemap. It does not type-check: Astro strips types without checking them. Rely on your editor's TypeScript server (or add `@astrojs/check` + `typescript` as dev deps if needed).

Astro 7 runs `astro dev` as a background process. If `pnpm dev` reports another server is already running, stop it with `pnpm astro dev stop` instead of using `--force` or another port.

## Skills (on-demand workflows)

Use the matching skill in `.agents/skills/` before starting multi-step tasks:

| Skill | Path | Use when |
| --- | --- | --- |
| `write-post` | `.agents/skills/write-post/SKILL.md` | Writing a new Uzbek engineering post from an author's brief (measure, draft, sketches, translate, verify, commit) |
| `translate-post` | `.agents/skills/translate-post/SKILL.md` | Creating or updating English (`en/`) and Russian (`ru/`) translations of a post |
| `create-sketch` | `.agents/skills/create-sketch/SKILL.md` | Adding or modifying Excalidraw-style SVG diagrams in `scripts/sketches/build.ts` |
| `seo-audit` | `.agents/skills/seo-audit/SKILL.md` | Auditing or modifying SEO tags, JSON-LD, sitemap, RSS, robots, verification files, or live indexing |

## Architecture

**Static first.** `astro.config.mjs` sets `output: "server"`, but every page and endpoint declares `export const prerender = true`. The build emits static HTML plus the Vercel adapter bundle (`_render`) for `/_image` and server islands.

- Every new page or endpoint must export `prerender = true`. Without it, the route silently becomes a serverless function.
- Only opt a route into SSR (`prerender = false`) when it genuinely needs request-time data, and call that out explicitly.

**Routes**

| Route | Source | Notes |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Bio, latest 4 Uzbek posts, social links. Connected `Person` and `WebSite` JSON-LD (`@id` graph) |
| `/blog` | `src/pages/blog/index.astro` | Uzbek posts grouped by year, client-side search (`/` focuses, `Escape` clears) and tag filter (`?q=`, `?tag=`). `Blog` JSON-LD |
| `/blog/[slug]` | `src/pages/blog/[slug].astro` | Uzbek original post via `PostLayout` |
| `/en/blog/[slug]`, `/ru/blog/[slug]` | `src/pages/en/blog/[slug].astro`, `src/pages/ru/blog/[slug].astro` | Translated post via `PostLayout`, prev/next within that language |
| `/blog/tags/[tag]` | `src/pages/blog/tags/[tag].astro` | Uzbek posts filtered by tag (`noindex, follow` when fewer than 3 posts) |
| `/og.png` | `src/pages/og.png.ts` | 1200x630 default OG image (avatar, name, role, stack) |
| `/og/[...slug].png` | `src/pages/og/[...slug].png.ts` | 1200x630 OG image per post and language (`/og/<slug>.png`, `/og/en/<slug>.png`, `/og/ru/<slug>.png`) |
| `/rss.xml` | `src/pages/rss.xml.ts` | Uzbek RSS 2.0 feed (`trailingSlash: false`, `atom:link`, `<language>uz</language>`, categories) |
| `/404` | `src/pages/404.astro` | Not found page (`noindex, follow`) |
| `/sitemap.xml` | `src/pages/sitemap.xml.ts` | Single sitemap with `<lastmod>`, `uz`/`en`/`ru`/`x-default`, excludes `/blog/tags/` and `/404` |

**Client runtime.** `src/layouts/BaseLayout.astro` mounts `<ClientRouter />` (View Transitions), and one bundled `<script>` in that file owns every site-wide behavior: theme toggling, scroll-aware header/progress line, gliding list highlight (`[data-list]`/`[data-row]`), TOC rail active state, language menu close handling, back-to-top button, title sprout easter egg, code block wrapper/copy button, table wrapper, and reduced-motion video pausing.

Rules:
- Bundled scripts run once per visit, not once per page. Register per-page setup on `astro:page-load` (which also fires on first load). Register delegated `document` listeners once at module level.
- Window listeners leak across navigations. Register scroll listeners through `onScroll()` or push teardowns into `cleanups`; both drain on `astro:before-swap`.
- The router replaces `<html>` attributes on swap, dropping `.dark`. `BaseLayout.astro` re-applies it on `astro:after-swap`. Do not duplicate that logic.
- `is:inline` scripts run before first paint (the theme class). Keep them short and ES5-style; they execute once unless marked `data-astro-rerun`.
- Theme is the `.dark` class on `<html>`, persisted in `localStorage.theme`, animated with `document.startViewTransition` (`data-vt="theme"`).

## Where things live

| Task | File |
| --- | --- |
| Site name, title, description, URL, OG default, Twitter handle | `src/config/site.ts` (`SITE`) |
| Social links on home page and `Person.sameAs` | `src/config/site.ts` (`SOCIAL_LINKS`) |
| Home page copy and bio | `src/pages/index.astro` |
| Blog posts | `src/content/blog/<slug>.md` (uz), `src/content/blog/{en,ru}/<slug>.md` |
| Content schema | `src/content.config.ts` |
| Post page layout, `BlogPosting` JSON-LD, `hreflang`, `og:locale:alternate` | `src/layouts/PostLayout.astro` |
| Language switcher (`O'zbekcha`, `English`, `Русский`) | `src/components/LanguageMenu.astro` |
| Locales, slugs, `postUrl`, `getPosts`, `postPaths`, `getTranslations`, `readingTime`, `groupByYear` | `src/lib/posts.ts` |
| UTC date formatting (`long`, `short`, `day`) | `src/lib/date.ts` |
| Document shell and all client-side behavior | `src/layouts/BaseLayout.astro` |
| Header: nav, theme toggle, reading title, progress line | `src/components/Header.astro` |
| Footer: RSS and source link | `src/components/Footer.astro` |
| Post list rows shared by home, blog, and tag pages | `src/components/PostList.astro` |
| Meta, canonical, robots, `hreflang`, Open Graph, Twitter, verification tags | `src/components/SEOHead.astro` |
| Breadcrumb JSON-LD | `src/components/Breadcrumbs.astro` |
| Vercel Web Analytics | `<Analytics />` at end of `<body>` in `src/layouts/BaseLayout.astro` |
| Design tokens, motion, component and prose styles | `src/styles/global.css` |
| OG rendering helpers (size, palette, Jost TTF fetch, fallback font, sharp) | `src/lib/og.ts` |
| Sketch generator library and entries | `scripts/sketches/lib.ts`, `scripts/sketches/build.ts`, `scripts/sketches/preview.ts` |
| Static assets, favicons, `robots.txt`, `site.webmanifest`, verification HTML files | `public/` |

Keep `src/config/site.ts` and `src/components/` free of dead exports. Nav links live directly in `Header.astro`.

## Content and i18n rules

Posts load via Astro `glob` loader from `src/content/blog/**/*.md` and are validated at build time:

```yaml
---
title: "Post title"                 # required, rendered as <h1>
date: "YYYY-MM-DD"                  # required, quoted string (not YAML date)
excerpt: "One or two sentences."    # required, used in lists, meta description, RSS, OG
tags:                               # required, lowercase, hyphenated
  - nodejs
cover: "https://..."                # optional, hero image & BlogPosting.image
---
```

- **Slug:** filename and URL. Lowercase, digits, and hyphens only; never date-prefixed. Changing a slug breaks a public URL.
- **Headings:** never use `#` H1 in Markdown bodies (`title` is the `<h1>`). Start sections at `##`. TOC renders when there are more than 2 headings at depth 2 or 3.
- **Code blocks:** always declare a language. Shiki themes: `github-light` (light) and `vesper` (dark).
- **Reading time:** 230 words/min from raw body.
- **Translations:** Uzbek original in `src/content/blog/<slug>.md`; same filename under `en/` and `ru/`. `getPosts()` defaults to `"uz"` so lists, tags, and RSS never mix languages. Site chrome stays English.
- **i18n routing:** `astro.config.mjs` configures `locales: ["uz", "en", "ru"]`, `defaultLocale: "uz"`, `routing: { prefixDefaultLocale: false }`. Keep `LOCALES` in `src/lib/posts.ts` and folders under `src/pages/{en,ru}/` in sync.
- **Typography:** do not use em dashes (U+2014) or en dashes (U+2013) in posts, UI copy, or docs. Use colons, commas, parentheses, or separate sentences.
- **Media:** sketches belong in `public/sketches/` (generated only, never hand-edited). Recordings belong in `public/media/` as MP4 (`-c:v libx264 -crf 26 -movflags +faststart`) with a poster JPEG, embedded via `<video autoplay loop muted playsinline>`.
- **Font coverage:** Jost serves Latin (including Uzbek `oʻ`/`gʻ`) and Cyrillic on pages and OG cards. Any replacement must cover Cyrillic too.

## SEO invariants

- **One URL per page (`trailingSlash: "never"`).** Internal links, canonicals, `hreflang`, RSS (`trailingSlash: false`), and sitemap omit trailing slashes; only root uses `https://uchkun.io/`. Vercel 308-redirects `/path/` to `/path`.
- **Sitemap and HTML `hreflang` must match.** Both emit `uz`, `en`, `ru`, and `x-default` (pointing to Uzbek). `src/pages/sitemap.xml.ts` is the only sitemap endpoint; it emits `<lastmod>` from post frontmatter dates and excludes `/blog/tags/` and `/404`.
- **JSON-LD entity graph.** `index.astro` defines `#person` and `#website`; `blog/index.astro` emits `Blog`; `PostLayout.astro` emits `BlogPosting` (`@id`, `url`, `image`, `datePublished`, `dateModified`, `wordCount`, `inLanguage`, `#person` refs); `Breadcrumbs.astro` emits `BreadcrumbList`.
- **Robots policy.** `SEOHead.astro` defaults to `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`. `404.astro` and tag pages with fewer than 3 posts set `noindex, follow`.
- **Verification files.** Do not remove `public/google6d395aa1c68dc258.html`, `public/googlef45bf3a82dad87ac.html`, `public/yandex_4acfeedc1181fcca.html`, or the verification `<meta>` tags in `SEOHead.astro` unless the owner confirms which property is active.

## Code conventions

- Use `@/*` alias (`src/*`) instead of relative cross-directory imports.
- Everything is `.astro` + vanilla TypeScript. Do not add React or another UI framework.
- Tailwind utilities handle layout and spacing. Anything with transitions, hover states, or repeated rules belongs in `src/styles/global.css`. No CSS modules, no component `<style>` blocks.
- Colors come strictly from tokens in `global.css`: `--bg`, `--fg`, `--fg-2`, `--fg-3`, `--line`, `--fill`, `--code-bg`, `--ok`. No new colors, gradients, or shadows.
- Motion uses one easing (`--swift`), 200 to 300ms for feedback, 600 to 700ms for entrances (`data-reveal` with `--i`). Every animation must communicate state. `prefers-reduced-motion` at the end of `global.css` zeroes all durations.
- List hover highlight: wrap list in `[data-list]`, mark interactive links `[data-row]`.
- Commits follow Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `content:`, `chore(deps):`.

## Dependencies

- Use **pnpm** exclusively. Never create `package-lock.json`, `yarn.lock`, or `bun.lock`.
- `dependencies`: runtime/build packages imported by site code or Astro (`astro`, `@astrojs/*`, `@lucide/astro`, `@vercel/analytics`, `satori`, `satori-html`, `sharp`).
- `devDependencies`: build/tooling only (`tailwindcss`, `@tailwindcss/vite`, `opentype.js`, `roughjs`). `@vercel/analytics` is the only package shipping code to the browser.
- Do not add `@types/*` for libraries that ship types. Do not downgrade packages to paper over bugs.
- `pnpm-workspace.yaml` manages `allowBuilds` (`esbuild`, `sharp`) and `minimumReleaseAgeExclude`. Add entries there only when a new install script or very recent release requires it.

## Known gotchas

- **Vite dep optimization and View Transitions.** Keep the `astro/virtual-modules/transitions-*` entries in `vite.optimizeDeps.include` inside `astro.config.mjs`. Without them, Vite re-optimizes on first load and leaves the dev toolbar stuck on a 504 "Outdated Optimize Dep" (Astro 7.3 + Vite 8.3).
- **Build requires network access.** Astro fetches Jost via Google Fonts at build time; `src/lib/og.ts` separately fetches Jost TTF and the GitHub avatar (falling back to a system font and no avatar if offline).
- **Analytics placement.** Keep `<Analytics />` at the end of `<body>`, never in `<head>`. It renders a `<vercel-analytics>` custom element, which causes the HTML parser to close `<head>` early and push later tags/stylesheets into `<body>`.
- **TOC rail.** Fixed on the right edge from `md` up; links stay focusable via `opacity` (not `visibility`) so keyboard tabbing opens the panel. Active heading is the last one past the upper third of the viewport. Back-to-top button is `inert` until scrolled past `100vh`.
- **Dark mode sketches.** `global.css` inverts `/sketches/*` images with `filter: invert(93%) hue-rotate(180deg)`. Draw sketches for a light background only.

## Before you finish a change

1. `pnpm build` passes.
2. For UI changes, run `pnpm dev`, check the affected pages, console, and network panel (no 504s).
3. Any new page or endpoint exports `prerender = true`.
4. No lockfile other than `pnpm-lock.yaml`.
5. No U+2013 or U+2014 dashes in changed prose/docs.
