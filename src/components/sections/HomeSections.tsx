import Image from "next/image";
import { PracticeLoop } from "@/components/diagrams/PracticeLoop";
import { PracticePanel } from "@/components/diagrams/PracticePanel";
import { SampleDoc, type Doc } from "@/components/diagrams/DeliverableDocs";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Chips, Eyebrow, Heading } from "@/components/ui";
import s from "./home.module.scss";

/**
 * Homepage sections of the design refresh (docs/website-transformation/17-design-refresh.md).
 * Each section has its own layout so the page is not one card row after another.
 * All drawings are decorative (aria-hidden); the text beside them carries the meaning.
 */
const Arrow = () => (
  <span className={s.arrow} aria-hidden="true">
    →
  </span>
);

export type Practice = {
  slug: string;
  href: string;
  title: string;
  text: string;
  chips?: readonly string[];
};

/* ---------- Capabilities (homepage): one large row per practice, drawing beside the text ---------- */

export type PracticeRow = Practice & {
  tagline: string;
  /** What a client walks away with: one large word and the deliverable behind it. */
  points: readonly (readonly [word: string, deliverable: string])[];
};

/**
 * Practices as numbered copy with a sample deliverable each. On wide screens the documents are one stack that
 * stays in view, with the practice being read in front (`data-active` and `--at`, set by MotionScope); elsewhere each
 * follows its copy.
 */
export function PracticeRows({
  practices,
  anchors,
}: {
  practices: readonly PracticeRow[];
  anchors?: boolean;
}) {
  return (
    <ol className={s.prows} data-steps="" style={{ "--rows": practices.length, "--at": 0 } as CSSProperties}>
      {practices.map((p, i) => (
        <li key={p.slug} className={s.prow} style={{ "--i": i } as CSSProperties} data-active={i === 0 ? "" : undefined}>
          <div className={s.prowText} id={anchors ? p.slug : undefined} data-step="">
            <div className={s.prowNo} aria-hidden="true">
              <b>{String(i + 1).padStart(2, "0")}</b>
              <span>/ {String(practices.length).padStart(2, "0")}</span>
              {practices.map((q, j) => (
                <i key={q.slug} data-on={j <= i ? (j === i ? "now" : "") : undefined} />
              ))}
            </div>
            <Heading as="h3" size="h2">
              {p.title}
            </Heading>
            <p>{p.text}</p>
            <ul className={s.points} aria-label="What you get">
              {p.points.map(([word, deliverable]) => (
                <li key={word}>
                  <strong>{word}</strong>
                  <span>{deliverable}</span>
                </li>
              ))}
            </ul>
            <Link href={p.href} className={s.prowLink} aria-label={`Explore ${p.title}`}>
              Explore <Arrow />
            </Link>
          </div>
          <div className={s.prowArt}>
            {/* In the last cell, which is always the lowest: behind every document. */}
            {i === practices.length - 1 && <PracticeLoop className={s.prowLoop} />}
            <PracticePanel slug={p.slug} no={i + 1} />
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Compliance: one requirement followed, document by document, to its evidence ---------- */

/** Invented sample content, marked "Sample" on each document. The control is a short policy file instead of rows. */
const CHAIN: readonly { label: string; text: string; doc?: Doc }[] = [
  {
    label: "Requirement",
    text: "Access to regulated data is restricted and logged.",
    doc: {
      name: "Requirement",
      rows: [
        ["Customer data", "Regulated", "In scope"],
        ["Access", "Named roles only", "Required"],
        ["Logging", "Every access", "Required"],
      ],
    },
  },
  { label: "Control", text: "Identity policy and logging, defined as code." },
  {
    label: "Check",
    text: "Policy evaluated on every change, and continuously after.",
    doc: {
      name: "Policy check",
      rows: [
        ["Access by role", "On every change", "Passed"],
        ["Access logs on", "Continuously", "Passed"],
        ["Unused access", "Continuously", "!Review"],
      ],
    },
  },
  {
    label: "Evidence",
    text: "A dated record your assessor can open.",
    doc: {
      name: "Evidence record",
      rows: [
        ["Access review", "Signed and dated", "Filed"],
        ["Access logs", "Daily export", "Filed"],
        ["Change approval", "Linked ticket", "Filed"],
      ],
    },
  },
];

const POLICY = [
  ["data", "customer-records"],
  ["allow", "role: support-lead"],
  ["require", "mfa"],
  ["log", "every access"],
  ["deny", "everyone else"],
] as const;

export function ComplianceChain({
  links,
  foot,
}: {
  links: readonly { href: string; title: string; text: string }[];
  foot?: ReactNode;
}) {
  return (
    <>
      <ol className={s.chain}>
        {CHAIN.map((step, i) => (
          <li key={step.label} data-reveal="" data-tone={i === CHAIN.length - 1 ? "dark" : undefined}>
            <span className={s.chainNo} aria-hidden="true">{i + 1}</span>
            <Heading as="h3">{step.label}</Heading>
            <p>{step.text}</p>
            {step.doc ? (
              <SampleDoc doc={step.doc} />
            ) : (
              <div className={s.policy} aria-hidden="true">
                <div>
                  <b>access-policy</b>
                  <span>Sample</span>
                </div>
                <ul>
                  {POLICY.map(([key, value]) => (
                    <li key={key}>
                      <b>{key}</b> {value}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        ))}
      </ol>
      <ul className={s.topics}>
        {links.map((l) => (
          <li key={l.href} data-reveal="">
            <Link href={l.href} className={s.topic}>
              <b>
                {l.title} <Arrow />
              </b>
              <span>{l.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      {foot && <div className={s.chainFoot}>{foot}</div>}
    </>
  );
}

/* ---------- Outputs: each with a small drawing of the artifact ---------- */

const ARTIFACT_ART: Record<string, ReactNode> = {
  Design: (
    <>
      <rect
        className={s.artFill}
        x="14"
        y="12"
        width="132"
        height="22"
        rx="5"
      />
      <rect
        className={s.artFillStrong}
        x="14"
        y="44"
        width="60"
        height="34"
        rx="5"
      />
      <rect className={s.artFill} x="86" y="44" width="60" height="34" rx="5" />
      <path className={s.artLine} d="M44 34v10M116 34v10" />
    </>
  ),
  Controls: (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(0 ${i * 17})`}>
          <rect
            className={s.artChipSoft}
            x="14"
            y="14"
            width="46"
            height="9"
            rx="4.5"
          />
          <path className={s.artLine} d="M66 18.500h22" />
          <rect
            className={i === 1 ? s.artChip : s.artFillStrong}
            x="94"
            y="14"
            width="52"
            height="9"
            rx="4.5"
          />
        </g>
      ))}
    </>
  ),
  Evidence: (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(0 ${i * 17})`}>
          <rect
            className={s.artFillStrong}
            x="14"
            y="13"
            width="11"
            height="11"
            rx="3"
          />
          <path className={s.artTick} d="M16.500 18.500l2.200 2.200 4-4.400" />
          <rect
            className={s.artChipSoft}
            x="34"
            y="14"
            width={[96, 72, 104, 60][i]}
            height="9"
            rx="4.500"
          />
        </g>
      ))}
    </>
  ),
  Operations: (
    <>
      <path className={s.artLine} d="M14 78h132" />
      {[30, 46, 24, 54, 38, 60, 44].map((h, i) => (
        <rect
          key={i}
          className={i === 5 ? s.artChip : s.artFillStrong}
          x={18 + i * 18}
          y={76 - h}
          width="11"
          height={h}
          rx="3"
        />
      ))}
    </>
  ),
};

export function OutputArtifacts({
  items,
}: {
  items: readonly { label: string; title: string; text: string }[];
}) {
  return (
    <ul className={s.artifacts}>
      {items.map((item) => (
        <li key={item.title} data-reveal="">
          <svg
            className={s.artifactArt}
            viewBox="0 0 160 90"
            aria-hidden="true"
          >
            {ARTIFACT_ART[item.label]}
          </svg>
          <span className={s.index}>{item.label}</span>
          <Heading as="h3" size="h3">
            {item.title}
          </Heading>
          <p>{item.text}</p>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Engagement models: two panels ---------- */

export function EngagementPanels({
  items,
}: {
  items: readonly { label: string; title: string; text: string }[];
}) {
  return (
    <div className={s.panels}>
      {items.map((item, i) => (
        <div key={item.label} className={s.panelCard} data-reveal="">
          <span className={s.panelMark} aria-hidden="true">
            {/* A closed shape for work with an end, a loop for ongoing operation. */}
            <svg viewBox="0 0 24 24">
              {i === 0 ? (
                <path d="M5 5h14v14H5zM9 12l2 2 4-4" />
              ) : (
                <path d="M4 12a8 8 0 0 1 14-5.300M20 12a8 8 0 0 1-14 5.300M18 3v4h-4M6 21v-4h4" />
              )}
            </svg>
          </span>
          <Eyebrow>{item.label}</Eyebrow>
          <Heading as="h3" size="h3">
            {item.title}
          </Heading>
          <p>{item.text}</p>
        </div>
      ))}
    </div>
  );
}

/* ---------- Insights: the lead article with a sample of what it is about, then the rest ---------- */

const DEPENDENCY_REVIEW: Doc = {
  name: "Dependency review",
  rows: [
    ["New release", "Published 2 hours ago", "!Held"],
    ["Install script", "Added in this version", "!Blocked"],
    ["Lockfile", "Matches the registry", "Passed"],
    ["Publish token", "Short-lived", "Passed"],
  ],
};

export function InsightsFeature({
  posts,
}: {
  posts: readonly { href: string; category: string; title: string; excerpt: string; meta: string }[];
}) {
  return (
    <ul className={s.insights}>
      {posts.map((p, i) => (
        <li key={p.href} data-reveal="">
          <Link href={p.href} className={s.insight}>
            <span className={s.index}>{p.category}</span>
            <Heading as="h3" size={i === 0 ? "h2" : undefined}>
              {p.title}
            </Heading>
            <span className={s.excerpt}>{p.excerpt}</span>
            <span className={s.insightFoot}>
              <span>{p.meta}</span>
              <span className={s.more}>
                Read the article <Arrow />
              </span>
            </span>
          </Link>
          {i === 0 && (
            <div className={s.insightArt}>
              <SampleDoc doc={DEPENDENCY_REVIEW} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
