import { notFound } from "next/navigation";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { baseURL } from "@/resources/base";
import { blogPosts, getPost, getRelated } from "@/resources/blog";
import { isHiddenPost, isRetiredPost } from "@/resources/routeMigration";
import { PageHero } from "@/components/sections";
import { Button, CtaBlock, Heading, Page, Section, SectionHead } from "@/components/ui";
import { ShareButton } from "./ShareButton";
import styles from "../blog.module.scss";
import { openGraph, shareImage } from "@/resources/share";

/** Article category to the practice whose image it shares. */
const PRACTICE_OF: Record<string, string> = { DevOps: "devops", Security: "cloud-security", Compliance: "compliance" };

// Retired posts are answered 410 by the middleware; hidden posts are built but noindex.
export const dynamicParams = false;

export async function generateStaticParams() {
  return blogPosts.filter(p => !isRetiredPost(p.slug)).map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const title = post.metaTitle ?? post.title;
  const description = post.metaDescription ?? post.excerpt;
  return {
    title,
    description,
    openGraph: {
      ...openGraph(title, description, `${baseURL}/blog/${slug}`, PRACTICE_OF[post.category]),
      type: "article" as const,
      publishedTime: new Date(post.date).toISOString(),
      modifiedTime: new Date(post.updated ?? post.date).toISOString(),
    },
    alternates: { canonical: `/blog/${slug}` },
    ...(isHiddenPost(slug) ? { robots: { index: false, follow: true } } : {}),
  };
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

/* Extract h2 headings from raw HTML body for sidebar ToC */
function extractHeadings(html: string) {
  const matches = [...html.matchAll(/<h2>(.*?)<\/h2>/g)];
  return matches.map(m => m[1]);
}
/** Anchor id for a heading, so the sidebar contents can link to it. */
const headingId = (h: string) => h.replace(/<[^>]+>/g, "").toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const withHeadingIds = (html: string) => html.replace(/<h2>(.*?)<\/h2>/g, (_, h: string) => `<h2 id="${headingId(h)}">${h}</h2>`);

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const related = getRelated(slug);
  const headings = extractHeadings(post.body);

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${baseURL}/blog/${slug}`,
    headline: post.title,
    description: post.excerpt,
    datePublished: new Date(post.date).toISOString(),
    dateModified: new Date(post.updated ?? post.date).toISOString(),
    // Posts are signed by the team, so the author is the organization, not a person.
    author: { "@type": "Organization", "@id": `${baseURL}/#organization`, name: "AlgoCrew", url: baseURL },
    publisher: {
      "@type": "Organization",
      "@id": `${baseURL}/#organization`,
      name: "AlgoCrew",
      url: baseURL,
      logo: { "@type": "ImageObject", url: `${baseURL}/images/LogoDark.png` },
    },
    image: shareImage(PRACTICE_OF[post.category]),
    url: `${baseURL}/blog/${slug}`,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${baseURL}/blog/${slug}` },
    keywords: post.tags.join(", "),
    articleSection: post.category,
    timeRequired: `PT${post.readTime}M`,
    inLanguage: "en-US",
    isPartOf: { "@type": "Blog", "@id": `${baseURL}/blog`, name: "AlgoCrew Blog" },
  };

  return (
    <Page>
      <JsonLd data={blogPostingSchema} />
      <PageHero
        trail={[{ label: "Insights", href: "/blog" }, { label: post.title, href: `/blog/${slug}` }]}
        tag={post.category}
        title={post.title}
        actions={
          <p className={styles.byline}>
            <span>{post.author.name}</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.readTime} min read</span>
          </p>
        }
      />

      <Section tight>
        <div className={styles.layout}>
          <article className={styles.article} dangerouslySetInnerHTML={{ __html: withHeadingIds(post.body) }} />

          <div className={styles.sidebar}>
            {headings.length > 0 && (
              <nav aria-labelledby="toc">
                <p className={styles.sideTitle} id="toc">In this article</p>
                <ul className={styles.toc}>
                  {headings.map(h => (
                    <li key={h}>
                      <a href={`#${headingId(h)}`} dangerouslySetInnerHTML={{ __html: h }} />
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <div>
              <p className={styles.sideTitle}>Topics</p>
              <p className={styles.tags}>{post.tags.join(", ")}</p>
            </div>
            <div className={styles.sideActions}>
              <ShareButton />
              <Button href="/contact" arrow>
                Discuss Your Cloud Strategy
              </Button>
            </div>
          </div>
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="soft">
          <SectionHead eyebrow="Keep reading" title="Related articles." />
          <ul className={styles.related}>
            {related.map(p => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className={styles.relatedCard}>
                  <span className={styles.sideTitle}>{p.category}</span>
                  <Heading as="h3">{p.title}</Heading>
                  <span className={styles.relatedMeta}>{formatDate(p.date)} · {p.readTime} min read</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section>
        <CtaBlock title="Talk to the team behind this article." text="Tell us what you run and where you are stuck." primary={{ label: "Discuss Your Cloud Strategy", href: "/contact" }} />
      </Section>
    </Page>
  );
}
