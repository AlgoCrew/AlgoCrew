import { baseURL } from "@/resources/base";
import { listedPosts } from "@/resources/blog";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS 2.0 feed of the listed Insights posts, newest first. */
export function GET() {
  const posts = [...listedPosts()].sort((a, b) => b.date.localeCompare(a.date));
  const items = posts
    .map((p) => {
      const link = `${baseURL}/blog/${p.slug}`;
      return `<item><title>${esc(p.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><category>${esc(p.category)}</category><description>${esc(p.excerpt)}</description></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>AlgoCrew Insights</title><link>${baseURL}/blog</link><atom:link href="${baseURL}/blog/rss.xml" rel="self" type="application/rss+xml"/><description>Cloud, DevSecOps, security and compliance insights from AlgoCrew.</description><language>en-us</language>${posts[0] ? `<lastBuildDate>${new Date(posts[0].updated ?? posts[0].date).toUTCString()}</lastBuildDate>` : ""}${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
