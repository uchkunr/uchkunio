// @ts-check
import fs from "node:fs";
import path from "node:path";
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";

const SITE_URL = "https://uchkun.io";
const BLOG_DIR = path.resolve("src/content/blog");

/** Map post URL paths to their frontmatter publication dates for sitemap <lastmod>. */
function getPostLastModMap() {
  /** @type {Map<string, string>} */
  const map = new Map();
  let latest = "";

  for (const [locale, dir] of [
    ["uz", BLOG_DIR],
    ["en", path.join(BLOG_DIR, "en")],
    ["ru", path.join(BLOG_DIR, "ru")],
  ]) {
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith(".md")) continue;
      const slug = file.slice(0, -3);
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const match = raw.match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})["']?\s*$/m);
      if (!match) continue;
      const date = match[1];
      const urlPath = locale === "uz" ? `/blog/${slug}` : `/${locale}/blog/${slug}`;
      map.set(`${SITE_URL}${urlPath}`, date);
      if (date > latest) latest = date;
    }
  }

  return { map, latest };
}

const { map: postDates, latest: latestPostDate } = getPostLastModMap();

export default defineConfig({
  site: SITE_URL,
  // One URL per page: internal links, hreflang, canonical and the sitemap all omit the slash,
  // and Vercel redirects /path/ to /path.
  trailingSlash: "never",
  output: "server",
  adapter: vercel(),
  // Posts are written in Uzbek at /blog/<slug>; translations live under /en/ and /ru/.
  // Keep in sync with LOCALES in src/lib/posts.ts.
  i18n: {
    locales: ["uz", "en", "ru"],
    defaultLocale: "uz",
    routing: { prefixDefaultLocale: false },
  },
  // Pairs /blog/<slug> with /en/blog/<slug> and /ru/blog/<slug> as hreflang alternates.
  integrations: [
    sitemap({
      i18n: { defaultLocale: "uz", locales: { uz: "uz", en: "en", ru: "ru" } },
      // Exclude thin tag archive pages from the sitemap so crawlers focus on real articles.
      filter: (page) => !page.includes("/blog/tags/"),
      serialize(item) {
        const lastmod = postDates.get(item.url) ?? (latestPostDate || undefined);
        const links = item.links ? [...item.links] : undefined;
        // Mirror the HTML <link rel="alternate" hreflang="x-default"> pointing to the Uzbek original.
        if (links && !links.some((link) => link.lang === "x-default")) {
          const uzLink = links.find((link) => link.lang === "uz");
          if (uzLink) links.push({ lang: "x-default", url: uzLink.url });
        }
        return {
          ...item,
          ...(lastmod ? { lastmod: `${lastmod}T00:00:00.000Z` } : {}),
          ...(links ? { links } : {}),
        };
      },
    }),
  ],
  // Fetched at build time and served from this origin. Astro also generates
  // metric-matched fallbacks so text does not shift when the real font lands.
  fonts: [
    {
      provider: fontProviders.google(),
      // Jost covers Latin (with Uzbek oʻ and gʻ) and Cyrillic, so one family serves every language.
      name: "Jost",
      cssVariable: "--font-jost",
      weights: ["400 600"],
      styles: ["normal"],
      subsets: ["latin", "cyrillic"],
      fallbacks: ["sans-serif"],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    // Pre-bundle the <ClientRouter /> modules up front. Otherwise Vite discovers
    // them on first page load, re-optimizes, and leaves the dev toolbar stuck on
    // a 504 "Outdated Optimize Dep" (Astro 7.3 + Vite 8.3).
    optimizeDeps: {
      include: [
        "astro/virtual-modules/transitions-events.js",
        "astro/virtual-modules/transitions-router.js",
        "astro/virtual-modules/transitions-swap-functions.js",
        "astro/virtual-modules/transitions-types.js",
      ],
    },
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "vesper",
      },
    },
  },
});
