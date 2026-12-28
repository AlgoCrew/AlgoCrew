"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { type Doc, SampleDoc } from "@/components/diagrams/DeliverableDocs";
import { Heading } from "@/components/ui";
import s from "./insights.module.scss";

/**
 * Insights listing (design refresh, docs/website-transformation/17): featured article, topic
 * filters with counts, title search, card grid. Receives summaries only, so article bodies are
 * not shipped to the browser.
 */
export type InsightSummary = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: number;
};

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** The latest article shows a sample document from its topic (decorative). */
const TOPIC_DOC: Record<string, Doc> = {
  DevOps: {
    name: "Pipeline checks",
    rows: [
      ["Secret scan", "Every commit", "Passed"],
      ["Dependency scan", "Every build", "Passed"],
      ["Image signature", "Before deployment", "Passed"],
      ["Production approval", "Service owner", "!Waiting"],
    ],
  },
  Security: {
    name: "Credential review",
    rows: [
      ["Deployment tokens", "Issued per run", "Passed"],
      ["State access", "Platform team only", "Reviewed"],
      ["Shared keys", "Two still in use", "!Rotating"],
      ["Audit logs", "Stored apart", "Passed"],
    ],
  },
  Compliance: {
    name: "Evidence index",
    rows: [
      ["Access review", "Evidence store", "Quarterly"],
      ["Log export", "Evidence store", "Daily"],
      ["Restore record", "Evidence store", "Quarterly"],
      ["Risk decision", "Waiting for its owner", "!Open"],
    ],
  },
};

const FIRST = 6;

const Meta = ({ post }: { post: InsightSummary }) => (
  <p className={s.meta}>
    <time dateTime={post.date}>{formatDate(post.date)}</time>
    <span aria-hidden="true">·</span>
    {post.readTime} min read
  </p>
);

export function InsightsList({ posts }: { posts: readonly InsightSummary[] }) {
  const [topic, setTopic] = useState("All");
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);

  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
    return [["All", posts.length] as const, ...[...counts.entries()].sort((a, b) => b[1] - a[1])];
  }, [posts]);

  const q = query.trim().toLowerCase();
  const filtering = topic !== "All" || q !== "";
  const matches = posts.filter(
    (p) => (topic === "All" || p.category === topic) && (!q || `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q)),
  );
  const [featured, ...rest] = posts;
  const grid = filtering ? matches : rest;
  /** Phones only (CSS): the first FIRST cards, then a button. Every link is in the HTML either way. */
  const short = !filtering && !all && grid.length > FIRST;

  return (
    <>
      {!filtering && featured && (
        <section className={s.featuredWrap} aria-labelledby="featured-title">
          <Link href={`/blog/${featured.slug}`} className={s.featured}>
            <div className={s.featuredCover}>
              <SampleDoc doc={TOPIC_DOC[featured.category] ?? TOPIC_DOC.DevOps} />
            </div>
            <div className={s.featuredBody}>
              <span className={s.label}>Latest · {featured.category}</span>
              <Meta post={featured} />
              <Heading as="h2" size="h2" id="featured-title">
                {featured.title}
              </Heading>
              <p className={s.excerpt}>{featured.excerpt}</p>
              <span className={s.more}>
                Read the article <span aria-hidden="true">→</span>
              </span>
            </div>
          </Link>
        </section>
      )}

      <section className={s.browse} aria-labelledby="all-articles">
        <div className={s.toolbar}>
          <Heading as="h2" size="h3" id="all-articles">
            {filtering ? "Matching articles" : "More articles"}
          </Heading>
          <div className={s.controls}>
            <div className={s.topics} role="group" aria-label="Filter by topic">
              {topics.map(([name, count]) => (
                <button
                  key={name}
                  type="button"
                  className={s.topic}
                  aria-pressed={topic === name}
                  onClick={() => setTopic(name)}
                >
                  {name} <span>{count}</span>
                </button>
              ))}
            </div>
            <label className={s.search}>
              <span className={s.srOnly}>Search articles</span>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="9" cy="9" r="6" />
                <path d="m13.5 13.5 4 4" />
              </svg>
              <input type="search" value={query} placeholder="Search articles" onChange={(e) => setQuery(e.target.value)} />
            </label>
          </div>
        </div>

        <p className={s.srOnly} aria-live="polite">
          {filtering ? `${matches.length} ${matches.length === 1 ? "article" : "articles"} found` : ""}
        </p>

        {grid.length > 0 ? (
          <ul ref={list} className={s.grid} data-short={short || undefined}>
            {grid.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`} className={s.card}>
                  <span className={s.label}>{post.category}</span>
                  <Heading as="h3" size="h3">
                    {post.title}
                  </Heading>
                  <p className={s.excerpt}>{post.excerpt}</p>
                  <Meta post={post} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={s.empty}>
            <p>No articles match that search.</p>
            <button
              type="button"
              className={s.topic}
              onClick={() => {
                setTopic("All");
                setQuery("");
              }}
            >
              Show all articles
            </button>
          </div>
        )}
        {short && (
          <button
            type="button"
            className={s.showAll}
            onClick={() => {
              setAll(true);
              // The button is about to go: keep the reader's place on the first new card.
              requestAnimationFrame(() => list.current?.children[FIRST]?.querySelector("a")?.focus({ preventScroll: true }));
            }}
          >
            Show all {grid.length} articles
          </button>
        )}
      </section>
    </>
  );
}
