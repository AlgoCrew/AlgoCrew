import { baseURL } from "@/resources/base";

export const dynamic = "force-static";

/**
 * robots.txt as text, so it can carry Cloudflare's Content-Signal line (contentsignals.org),
 * which Next's MetadataRoute.Robots cannot express. AI may use pages for search results,
 * answers and training (training allowed by the business, Dec 2026).
 * Server internals stay out; Open Graph images under /api/og/ stay fetchable (05 §3).
 */
export function GET() {
  const body = `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Allow: /api/og/
Disallow: /api/

Host: ${baseURL}
Sitemap: ${baseURL}/sitemap.xml
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
