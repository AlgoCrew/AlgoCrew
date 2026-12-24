import { baseURL } from "./once-ui.config";
import { listedPosts } from "./blog";
import { BOUNDARY_STATEMENT, FRAMEWORK_NAMES } from "./frameworks";
import { liveServices, pillars, servicePath } from "./pillars";
import { PLATFORM_NAMES } from "./platforms";
import { ENGAGEMENT_FAQ } from "./engagement";
import { site } from "./site";

/**
 * llms.txt and llms-full.txt (https://llmstxt.org): a plain summary of the site for AI search and assistants.
 * Built from the same gated data as the pages, so it never names a page that is not live.
 */
const SUMMARY =
  "AlgoCrew is a specialist cloud engineering partner: cloud consulting and migration, DevOps and DevSecOps, cloud security, compliance readiness and managed cloud services.";

const url = (path: string) => (path === "/" ? baseURL : `${baseURL}${path}`);
const byDate = () => [...listedPosts()].sort((a, b) => b.date.localeCompare(a.date));

/** HTML post body to readable plain text with markdown-style headings and bullets. */
export const htmlToText = (html: string): string =>
  html
    .replace(/<h2[^>]*>(.*?)<\/h2>/g, "\n## $1\n")
    .replace(/<h3[^>]*>(.*?)<\/h3>/g, "\n### $1\n")
    .replace(/<li[^>]*>/g, "- ")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g, (_, href: string, text: string) => `${text} (${href.startsWith("/") ? url(href) : href})`)
    .replace(/<\/(p|li|ul|ol)>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ")
    .split("\n").map((l) => l.trim()).join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^(- .*)\n\n(?=- )/gm, "$1\n")
    .trim();

const contact = () =>
  [
    site.email && `- Email: ${site.email}`,
    site.phone && `- Phone: ${site.phone}`,
    site.city && `- Location: ${site.city}`,
    site.bookingUrl && `- Book a call: ${site.bookingUrl}`,
    `- Contact form: ${url("/contact")}`,
  ].filter(Boolean).join("\n");

export function llmsTxt(): string {
  const services = liveServices();
  return `# ${site.brand}

> ${SUMMARY}

${BOUNDARY_STATEMENT}

Clouds we work on: ${PLATFORM_NAMES.map((p) => p.name).join(", ")}.
Frameworks we map controls to: ${FRAMEWORK_NAMES.map((f) => f.name).join(", ")}.

## Services

${services.map((s) => `- [${s.title}](${url(servicePath(s))}): ${s.seo.description}`).join("\n")}

## Company

- [Home](${url("/")}): what we do and how we work
- [Services](${url("/services")}): all services
- [Cloud platforms](${url("/cloud-platforms")}): public, private and on-premises clouds
- [Our approach](${url("/our-approach")}): how an engagement runs
- [About](${url("/about")}): who we are
- [Careers](${url("/careers")}): open roles
- [Contact](${url("/contact")}): start a conversation

## Frequently asked questions

${ENGAGEMENT_FAQ.map((f) => `- **${f.q}** ${f.a}`).join("\n")}

## Insights

${byDate().map((p) => `- [${p.title}](${url(`/blog/${p.slug}`)}): ${p.excerpt}`).join("\n")}

## Contact

${contact()}

## Optional

- [Full text for AI assistants](${url("/llms-full.txt")})
- [Blog RSS feed](${url("/blog/rss.xml")})
- [Sitemap](${url("/sitemap.xml")})
- [Privacy policy](${url("/privacy-policy")})
- [Terms](${url("/terms")})
`;
}

export function llmsFullTxt(): string {
  const services = pillars().filter((p) => liveServices().includes(p));
  const svc = services.map((s) => {
    const caps = s.capabilities.map((c) => `- **${c.title}**: ${c.body}`).join("\n");
    const faq = s.faq.map((q) => `**${q.q}**\n${q.a}`).join("\n\n");
    return `## ${s.title}\n\nURL: ${url(servicePath(s))}\n\n${s.lead}\n${caps ? `\n### What we do\n\n${caps}\n` : ""}${s.deliverables.length ? `\n### Deliverables\n\n${s.deliverables.map((d) => `- ${d}`).join("\n")}\n` : ""}${faq ? `\n### Questions\n\n${faq}\n` : ""}`;
  });
  const posts = byDate().map(
    (p) => `## ${p.title}\n\nURL: ${url(`/blog/${p.slug}`)}\nPublished: ${p.date}${p.updated ? `\nUpdated: ${p.updated}` : ""}\nCategory: ${p.category}\n\n${htmlToText(p.body)}`,
  );
  return `# ${site.brand}: full text

> ${SUMMARY}

${BOUNDARY_STATEMENT}

# Contact

${contact()}

# Services

${svc.join("\n\n")}

# Insights

${posts.join("\n\n---\n\n")}
`;
}
