export const prerender = true;
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { SITE } from "@/config/site";
import { getPosts, postUrl } from "@/lib/posts";

export async function GET(context: APIContext) {
  const posts = await getPosts();

  const site = context.site ?? SITE.url;
  const feedUrl = new URL("/rss.xml", site).href;

  return rss({
    title: SITE.name,
    description: SITE.description,
    site,
    trailingSlash: false,
    xmlns: { atom: "http://www.w3.org/2005/Atom" },
    customData: `<language>uz</language><atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />`,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.date),
      description: post.data.excerpt,
      link: postUrl(post),
      categories: post.data.tags,
    })),
  });
}
