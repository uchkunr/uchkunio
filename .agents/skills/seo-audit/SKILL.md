---
name: seo-audit
description: >-
  Use this skill when auditing, debugging, or modifying SEO on uchkun.io,
  including meta tags, Open Graph/Twitter cards, JSON-LD structured data,
  robots.txt, sitemap, RSS, hreflang, redirects, and search indexing checks.
---

# SEO Audit and Verification

Use this runbook after changing SEO-related files (`astro.config.mjs`, `src/config/site.ts`, `src/components/SEOHead.astro`, `src/components/Breadcrumbs.astro`, `src/layouts/BaseLayout.astro`, `src/layouts/PostLayout.astro`, `src/pages/rss.xml.ts`, or `public/robots.txt`) or when investigating search visibility.

## 1. Build and inspect generated artifacts

Run `pnpm build` and check `dist/client/`:

- **Sitemap (`dist/client/sitemap-0.xml`):**
  - Every URL omits trailing slashes (except `https://uchkun.io/`).
  - Every `<url>` includes `<lastmod>` (post frontmatter `date` for posts, latest post date for `/` and `/blog`).
  - Multilingual posts list `hreflang="uz"`, `"en"`, `"ru"`, AND `"x-default"` (pointing to Uzbek).
  - Thin `/blog/tags/` pages are excluded.
- **RSS (`dist/client/rss.xml`):**
  - `<link>` and `<guid>` have **no trailing slashes** (`trailingSlash: false`).
  - Includes `<language>uz</language>`, `<atom:link rel="self" type="application/rss+xml">`, and `<category>` items.
- **HTML meta and robots:**
  - `/` (`index.html`): descriptive `<title>` (`Uchkun Rakhimov | Backend Engineer`), canonical `https://uchkun.io/`, `alt="Uchkun Rakhimov"` on avatar, `og:image:type` and `og:image:alt`, `twitter:image:alt`, `meta name="robots"` allowing indexing.
  - `/blog` (`blog/index.html`): `<title>` includes keywords (`Backend Engineering Blog | uchkun.io`), accurate description, `Blog` JSON-LD.
  - Posts (`/blog/<slug>`, `/en/blog/<slug>`, `/ru/blog/<slug>`): matching `<html lang>`, `og:locale`, `og:locale:alternate`, `hreflang` + `x-default`, ISO `article:published_time` / `article:modified_time`, `article:author`, `BlogPosting` JSON-LD with `@id`, `url`, `image`, `datePublished`, `dateModified`, `wordCount`, and `#person` refs.
  - `/404.html` and tag pages with fewer than 3 posts: `<meta name="robots" content="noindex, follow">`.
- **OG images:** verify `/og.png`, `/og/<slug>.png`, `/og/en/<slug>.png`, and `/og/ru/<slug>.png` exist in `dist/client/`.

## 2. Check live endpoints after deploy

```bash
curl.exe -sI https://uchkun.io
curl.exe -sI https://www.uchkun.io          # expect 308 -> https://uchkun.io/
curl.exe -sI https://uchkun.io/blog/        # expect 308 -> /blog
curl.exe -sL https://uchkun.io/robots.txt
curl.exe -sL https://uchkun.io/sitemap-index.xml
curl.exe -sL https://uchkun.io/sitemap-0.xml
curl.exe -sL https://uchkun.io/rss.xml
```

Verify search-engine ownership files still return 200 OK (do not delete without owner confirmation):
- `/google6d395aa1c68dc258.html`
- `/googlef45bf3a82dad87ac.html`
- `/yandex_4acfeedc1181fcca.html`

## 3. Content and discoverability checks

- Measure frontmatter `excerpt` lengths across all posts (`uz`, `en`, `ru`); flag excerpts significantly longer than 160 characters because search engines truncate them.
- Confirm multilingual discoverability: check whether `/en/blog` and `/ru/blog` index pages exist (currently they do not, so EN/RU posts rely on `LanguageMenu`, `hreflang`, and sitemap).
- Remember that technical SEO enables indexing, while non-branded ranking depends on post volume, topical depth, backlinks, and fresh sitemap submission in Google Search Console and Yandex Webmaster.

## 4. External search console steps (manual)

After deploying SEO changes:
1. Submit `https://uchkun.io/sitemap-index.xml` in Google Search Console and Yandex Webmaster.
2. Run URL Inspection and Request Indexing on `/`, `/blog`, and new/updated post URLs.
3. Confirm which Google verification file matches the active Search Console property before removing any duplicate file.
