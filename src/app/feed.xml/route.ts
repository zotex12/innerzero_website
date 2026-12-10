import { getAllPostsForFeed } from "@/lib/blog";
import {
  SITE_URL,
  absoluteUrl,
  buildExcerpt,
  toRfc822,
  toRssCdata,
  xmlEscape,
} from "@/lib/feeds";

// Built once per deploy (phase vercel-usage-prefetch-cache). Posts are .mdx
// files bundled at build time and every publish is a deploy, so the old
// hourly `revalidate = 3600` regenerated identical output. Route handlers
// are dynamic by default in Next 16 (route-handlers docs, "Caching"), so
// force-static is required: dropping revalidate alone would render per
// request. lastBuildDate below is therefore the build time. The response
// sets no Cache-Control of its own: the old route-set s-maxage=3600 made the
// CDN re-read the feed hourly even though it only changes on deploy. Note
// getAllPostsForFeed hides future-dated posts, so that cutoff now applies at
// build time (the blog scheduler only publishes posts dated today).
export const dynamic = "force-static";

const FEED_TITLE = "InnerZero Blog";
const FEED_DESCRIPTION =
  "Posts from InnerZero on local-first AI, coding agents, and related work.";
const LANGUAGE = "en-gb";
const COPYRIGHT = "Copyright 2026 InnerZero";
const GENERATOR = "InnerZero";

export async function GET() {
  const posts = getAllPostsForFeed();

  const lastBuildDate = toRfc822(new Date());

  const itemsXml = posts
    .map((post) => {
      const url = absoluteUrl(`/blog/${post.slug}`);
      const excerpt = buildExcerpt({
        description: post.description,
        content: post.content,
      });
      const categories = Array.isArray(post.tags)
        ? post.tags
            .filter((t) => typeof t === "string" && t.trim().length > 0)
            .map((t) => `      <category>${xmlEscape(t)}</category>`)
            .join("\n")
        : "";

      return [
        "    <item>",
        `      <title>${xmlEscape(post.title)}</title>`,
        `      <link>${xmlEscape(url)}</link>`,
        `      <guid isPermaLink="true">${xmlEscape(url)}</guid>`,
        `      <pubDate>${toRfc822(post.date)}</pubDate>`,
        `      <description>${toRssCdata(excerpt)}</description>`,
        categories || null,
        "    </item>",
      ]
        .filter((line) => line !== null)
        .join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${xmlEscape(FEED_TITLE)}</title>`,
    `    <link>${xmlEscape(SITE_URL + "/blog")}</link>`,
    `    <description>${toRssCdata(FEED_DESCRIPTION)}</description>`,
    `    <language>${LANGUAGE}</language>`,
    `    <lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    `    <copyright>${xmlEscape(COPYRIGHT)}</copyright>`,
    `    <generator>${xmlEscape(GENERATOR)}</generator>`,
    `    <atom:link href="${xmlEscape(SITE_URL + "/feed.xml")}" rel="self" type="application/rss+xml" />`,
    "    <image>",
    `      <url>${xmlEscape(SITE_URL + "/images/logo.png")}</url>`,
    `      <title>${xmlEscape(FEED_TITLE)}</title>`,
    `      <link>${xmlEscape(SITE_URL + "/blog")}</link>`,
    "    </image>",
    itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
