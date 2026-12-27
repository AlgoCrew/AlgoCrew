import Image from "next/image";
import { PracticeLoop } from "@/components/diagrams/PracticeLoop";
import { PracticePanel } from "@/components/diagrams/PracticePanel";
import { SupplyChainScene } from "@/components/diagrams/SupplyChainScene";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Chips, Eyebrow, Heading } from "@/components/ui";
import { Tilt } from "@/components/ui/Tilt";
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

/* ---------- Compliance: links as rows, and how a requirement becomes evidence ---------- */

const FLOW = [
  {
    label: "Requirement",
    text: "Access to regulated data is restricted and logged.",
  },
  { label: "Control", text: "Identity policy and logging, defined as code." },
  {
    label: "Check",
    text: "Policy evaluated on every change, and continuously after.",
  },
  { label: "Evidence", text: "A dated record your assessor can open." },
];

export function ComplianceSplit({
  head,
  links,
  foot,
}: {
  head: ReactNode;
  links: readonly { href: string; title: string; text: string }[];
  foot?: ReactNode;
}) {
  return (
    <div className={s.splitWide}>
      <div>
        {head}
        <ul className={s.rows}>
          {links.map((l) => (
            <li key={l.href} data-reveal="">
              <Link href={l.href} className={s.row}>
                <span>
                  <b>{l.title}</b>
                  <span>{l.text}</span>
                </span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
        {foot}
      </div>
      <Tilt>
        <figure className={s.flow} data-reveal="">
          <figcaption>How one requirement is handled</figcaption>
          <ol>
            {FLOW.map((f, i) => (
              <li key={f.label} data-depth={i === FLOW.length - 1 ? "2" : ""}>
                <span className={s.flowNode}>{`0${i + 1}`}</span>
                <span>
                  <b>{f.label}</b>
                  {f.text}
                </span>
              </li>
            ))}
          </ol>
        </figure>
      </Tilt>
    </div>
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

/* ---------- Insights: one featured post, the rest as rows ---------- */

export function InsightsFeature({
  posts,
}: {
  posts: readonly { href: string; category: string; title: string }[];
}) {
  const [first, ...rest] = posts;
  if (!first) return null;
  return (
    <div className={s.insights}>
      <Tilt>
        <Link href={first.href} className={s.insightLead} data-reveal="">
          <span className={s.index} data-depth="">
            {first.category}
          </span>
          <Heading as="h3" size="h2">
            {first.title}
          </Heading>
          <span className={s.more} data-depth="">
            Read the article <Arrow />
          </span>
          <SupplyChainScene className={s.insightArt} />
        </Link>
      </Tilt>
      <ul className={s.rows}>
        {rest.map((p) => (
          <li key={p.href} data-reveal="">
            <Link href={p.href} className={s.row}>
              <span>
                <span className={s.index}>{p.category}</span>
                <b>{p.title}</b>
              </span>
              <Arrow />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
