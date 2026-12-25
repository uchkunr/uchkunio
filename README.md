# uchkun.io

![Astro](https://img.shields.io/badge/Astro-7-FF5D01?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwind-css&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

Source code for [uchkun.io](https://uchkun.io), the personal site and backend engineering blog of Uchkun Rakhimov.

## Overview

Built with Astro 7 (`output: "server"` with every route prerendered to static HTML), deployed to Vercel. There is no database, no auth, no runtime API, and no required environment variables.

- **Content:** Markdown posts in an Astro content collection, validated against a Zod schema at build time.
- **Multilingual posts:** Uzbek originals at `/blog/<slug>`, English translations at `/en/blog/<slug>`, Russian translations at `/ru/blog/<slug>`. Site chrome stays in English.
- **No client framework:** All interactivity (theme toggle, View Transitions, search, tag filters, TOC rail, code copy, back-to-top, language menu) lives in vanilla TypeScript inside `BaseLayout.astro`.
- **Styling:** Tailwind CSS v4 over a minimal token palette in `src/styles/global.css`, supporting light and dark themes.
- **Typography:** Self-hosted Jost (Latin including Uzbek `oʻ`/`gʻ`, plus Cyrillic) via Astro's `fonts` config. Code uses the system monospace stack.
- **SEO:** Single `/sitemap.xml` with `<lastmod>` and `hreflang`/`x-default`, Uzbek RSS 2.0 feed (`/rss.xml`, no trailing slashes), canonical URLs (`trailingSlash: "never"`), Open Graph and Twitter cards, connected JSON-LD (`Person`, `WebSite`, `Blog`, `BlogPosting`, `BreadcrumbList`), and `noindex, follow` on `404` and tag pages with fewer than 3 posts.
- **Social cards:** 1200x630 PNG Open Graph images generated per page and per language at build time with Satori and sharp (`/og.png`, `/og/<slug>.png`, `/og/en/<slug>.png`, `/og/ru/<slug>.png`).
- **Diagrams:** Hand-drawn Excalidraw-style SVG sketches generated from TypeScript with `roughjs` and Excalidraw's Virgil font (text converted to paths).

## Requirements

- Node.js 22.12 or newer
- **pnpm** (do not use npm, yarn, or bun)

## Getting started

```bash
pnpm install
pnpm dev
```

The dev server runs at `http://localhost:4321` as a background process in Astro 7. Manage it explicitly:

```bash
pnpm astro dev logs
pnpm astro dev stop
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the background dev server |
| `pnpm build` | Validate content schema, prerender all routes, OG images, RSS, and `/sitemap.xml` |
| `pnpm preview` | Serve the production build locally |
| `pnpm astro <cmd>` | Run any Astro CLI command |
| `pnpm sketches` | Generate all SVG sketches into `public/sketches/` |
| `pnpm sketches <prefix>` | Generate only sketches whose key starts with `<prefix>` |
| `pnpm sketches:preview [prefix]` | Render PNG previews into `<os tmpdir>/sketches-preview` |

## Routes

| Route | Source | Notes |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Bio, latest 4 Uzbek posts, social links, `Person` + `WebSite` JSON-LD |
| `/blog` | `src/pages/blog/index.astro` | Uzbek posts grouped by year, search (`/` to focus, `Escape` to clear) and tag filter (`?q=`, `?tag=`), `Blog` JSON-LD |
| `/blog/[slug]` | `src/pages/blog/[slug].astro` | Uzbek original post |
| `/en/blog/[slug]` | `src/pages/en/blog/[slug].astro` | English translation |
| `/ru/blog/[slug]` | `src/pages/ru/blog/[slug].astro` | Russian translation |
| `/blog/tags/[tag]` | `src/pages/blog/tags/[tag].astro` | Uzbek posts by tag (`noindex, follow` when fewer than 3 posts) |
| `/og.png` | `src/pages/og.png.ts` | Default 1200x630 Open Graph card |
| `/og/[...slug].png` | `src/pages/og/[...slug].png.ts` | Per-post, per-language 1200x630 Open Graph card |
| `/sitemap.xml` | `src/pages/sitemap.xml.ts` | Single sitemap with `<lastmod>`, `uz`/`en`/`ru`/`x-default`, excludes `/blog/tags/` and `/404` |
| `/rss.xml` | `src/pages/rss.xml.ts` | Uzbek RSS 2.0 feed (`trailingSlash: false`, `atom:link`, `<language>uz</language>`, categories) |
| `/404` | `src/pages/404.astro` | Not found page (`noindex, follow`) |

## Writing posts

Create the Uzbek original at `src/content/blog/<slug>.md` (lowercase, hyphenated, never date-prefixed). Translations share the exact same filename under `en/` and `ru/`:

| File | URL |
| --- | --- |
| `src/content/blog/<slug>.md` | `/blog/<slug>` |
| `src/content/blog/en/<slug>.md` | `/en/blog/<slug>` |
| `src/content/blog/ru/<slug>.md` | `/ru/blog/<slug>` |

Frontmatter:

```yaml
---
title: "Post title"
date: "2026-10-14"
excerpt: "One or two sentences used in post lists, meta description, RSS, and JSON-LD."
tags:
  - nodejs
  - postgresql
cover: "https://example.com/cover.jpg" # optional
---
```

- Start Markdown sections at `##` (`title` renders as `<h1>`). A table of contents rail appears when there are more than 2 headings at depth 2 or 3.
- Always declare a language on fenced code blocks (Shiki themes: `github-light` and `vesper`).
- Do not use em dashes (U+2014) or en dashes (U+2013) in posts or docs.
- Lists, tag pages, and RSS display Uzbek originals only; each post links to its translations via the language switcher and emits matching `hreflang` tags.

## Project structure

```text
src/
├── config/site.ts              Site metadata and social links
├── content.config.ts           Zod schema for the blog collection
├── content/blog/               Uzbek originals + en/ and ru/ translations
├── layouts/
│   ├── BaseLayout.astro        Document shell, fonts, View Transitions, all client JS
│   └── PostLayout.astro        Shared post layout, BlogPosting JSON-LD, hreflang, TOC
├── components/                 Breadcrumbs, Footer, Header, LanguageMenu, PostList, SEOHead
├── lib/                        date.ts, og.ts, posts.ts
├── pages/
│   ├── index.astro             Home
│   ├── 404.astro               Not found (noindex)
│   ├── blog/                   Index, [slug], tags/[tag]
│   ├── en/blog/[slug].astro    English post pages
│   ├── ru/blog/[slug].astro    Russian post pages
│   ├── og.png.ts               Default OG image
│   ├── og/[...slug].png.ts     Per-post OG images
│   ├── rss.xml.ts              RSS 2.0 feed
│   └── sitemap.xml.ts          Single XML sitemap
└── styles/global.css           Tailwind v4 entry, design tokens, prose and component styles
scripts/sketches/               rough.js + Virgil font SVG generator and PNG previewer
public/                         Favicons, manifest, robots.txt, search verification files
.agents/skills/                 On-demand workflow runbooks (write-post, translate-post, create-sketch, seo-audit)
AGENTS.md                       Repository rules for humans and AI coding agents
CLAUDE.md                       Claude Code entry point importing AGENTS.md
```

## AI agent workflows

Repository conventions live in [AGENTS.md](AGENTS.md) (loaded by Claude Code via [CLAUDE.md](CLAUDE.md)). Multi-step workflows live in `.agents/skills/`:

- `write-post`: Measure claims, draft the Uzbek post, add sketches, translate, verify, and commit.
- `translate-post`: Translate or sync `en/` and `ru/` versions of a post.
- `create-sketch`: Build and preview hand-drawn SVG diagrams with `roughjs` and Virgil.
- `seo-audit`: Verify `/sitemap.xml`, `/rss.xml`, meta tags, JSON-LD, `robots`, and live endpoints.

## Deployment

Deploys to Vercel through `@astrojs/vercel`. Pushing to `master` triggers a production build. No environment variables are required.

Note: builds require network access so Astro can fetch Jost via Google Fonts and `src/lib/og.ts` can fetch Jost TTF and the GitHub avatar (OG generation falls back to a system font and omits the avatar when offline).

## License

[MIT](LICENSE)
