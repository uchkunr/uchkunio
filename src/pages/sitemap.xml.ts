export const prerender = true;
import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { SITE } from "@/config/site";
import { DEFAULT_LOCALE, LOCALES, localeOf, postUrl, slugOf, type Post } from "@/lib/posts";

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  alternates?: { hreflang: string; href: string }[];
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function toAbsoluteUrl(pathname: string, site: URL | string): string {
  const url = new URL(pathname, site);
  // Enforce trailingSlash: "never" except on the root path "/".
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.slice(0, -1);
  }
  return url.href;
}

export async function GET(context: APIContext) {
  const site = context.site ?? SITE.url;
  const allPosts = await getCollection("blog");

  // Group translations by slug so every post URL emits matching hreflang alternates.
  const bySlug = new Map<string, Post[]>();
  for (const post of allPosts) {
    const slug = slugOf(post);
    const group = bySlug.get(slug) ?? [];
    group.push(post);
    bySlug.set(slug, group);
  }
  for (const group of bySlug.values()) {
    group.sort((a, b) => LOCALES.indexOf(localeOf(a)) - LOCALES.indexOf(localeOf(b)));
  }

  const latestDate = allPosts.reduce((max, post) => (post.data.date > max ? post.data.date : max), "");

  const entries: SitemapEntry[] = [
    { loc: toAbsoluteUrl("/", site), lastmod: latestDate || undefined },
    { loc: toAbsoluteUrl("/blog", site), lastmod: latestDate || undefined },
  ];

  const sortedPosts = [...allPosts].sort((a, b) => {
    const localeDiff = LOCALES.indexOf(localeOf(a)) - LOCALES.indexOf(localeOf(b));
    return localeDiff !== 0 ? localeDiff : b.data.date.localeCompare(a.data.date);
  });

  for (const post of sortedPosts) {
    const group = bySlug.get(slugOf(post)) ?? [post];
    const original = group.find((p) => localeOf(p) === DEFAULT_LOCALE) ?? post;
    const alternates = [
      ...group.map((p) => ({ hreflang: localeOf(p), href: toAbsoluteUrl(postUrl(p), site) })),
      { hreflang: "x-default", href: toAbsoluteUrl(postUrl(original), site) },
    ];
    entries.push({
      loc: toAbsoluteUrl(postUrl(post), site),
      lastmod: post.data.date,
      alternates,
    });
  }

  const urls = entries.map((entry) => {
    const parts = [`<loc>${escapeXml(entry.loc)}</loc>`];
    if (entry.lastmod) parts.push(`<lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    if (entry.alternates) {
      for (const alt of entry.alternates) {
        parts.push(
          `<xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}"/>`,
        );
      }
    }
    return `  <url>${parts.join("")}</url>`;
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
