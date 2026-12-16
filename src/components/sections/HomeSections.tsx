import Link from "next/link";
import type { ReactNode } from "react";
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

export type Practice = { slug: string; href: string; title: string; text: string; chips?: readonly string[] };

/* ---------- Capabilities (homepage): one large row per practice, drawing beside the text ---------- */

export type PracticeRow = Practice & {
  tagline: string;
  /** Linked capability pills (/services); shown instead of plain chips. */
  links?: readonly { label: string; href: string }[];
};

/** Delivery stages with a shield gate between each and an evidence band below. */
const PipelineArt = () => (
  <svg className={s.prowSvg} viewBox="0 0 480 320" aria-hidden="true">
    <line className={s.artLine} x1="56" y1="136" x2="424" y2="136" />
    <line className={s.artFlow} x1="56" y1="136" x2="424" y2="136" />
    {[0, 1, 2, 3, 4].map((i) => {
      const x = 56 + i * 92;
      return (
        <g key={i}>
          <rect className={i === 4 ? s.artFillStrong : s.artFill} x={x - 30} y="94" width="60" height="84" rx="12" />
          <rect className={s.artChipSoft} x={x - 18} y="110" width="36" height="8" rx="4" />
          <circle className={i < 4 ? s.artChip : s.artDot} cx={x} cy="136" r="7" />
          <rect className={s.artChipSoft} x={x - 14} y="158" width="28" height="6" rx="3" />
          {i < 4 && (
            <g transform={`translate(${x + 46} 214)`}>
              <line className={s.artGuard} x1="0" y1="-42" x2="0" y2="-12" />
              <path className={s.artShield} d="M0-12l10 4v8c0 7-4 12-10 14-6-2-10-7-10-14v-8z" />
              <path className={s.artTick} d="M-4 2l3 3 6-6" />
            </g>
          )}
        </g>
      );
    })}
    <rect className={s.artFillStrong} x="40" y="248" width="400" height="34" rx="17" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} className={s.artChip} x={70 + i * 92} y="261" width="40" height="8" rx="4" />
    ))}
  </svg>
);

/** Data at the centre, with identity, network and workload rings around it. */
const RingsArt = () => (
  <svg className={s.prowSvg} viewBox="0 0 480 320" aria-hidden="true">
    {[132, 100, 68].map((r, i) => (
      <circle key={r} className={i === 0 ? s.artRingOuter : s.artRing} cx="240" cy="160" r={r} />
    ))}
    {[
      [240, 28], [372, 160], [240, 292], [108, 160], [311, 89], [169, 231],
      [340, 160], [140, 160], [240, 60], [240, 260], [288, 112], [192, 208],
    ].map(([x, y], i) => (
      <circle key={i} className={i < 4 ? s.artDot : s.artChip} cx={x} cy={y} r={i < 4 ? 5 : 4} />
    ))}
    <circle className={s.artFillStrong} cx="240" cy="160" r="40" />
    <rect className={s.artChip} x="226" y="156" width="28" height="22" rx="4" />
    <path className={s.artLock} d="M232 156v-6a8 8 0 0 1 16 0v6" />
  </svg>
);

/** Requirements on the left map to shared controls, which produce an evidence record. */
const ControlArt = () => (
  <svg className={s.prowSvg} viewBox="0 0 480 320" aria-hidden="true">
    {[56, 116, 176, 236].map((y, i) => (
      <g key={y}>
        <rect className={s.artFill} x="24" y={y} width="112" height="34" rx="8" />
        <rect className={s.artChipSoft} x="38" y={y + 13} width={[64, 76, 52, 70][i]} height="8" rx="4" />
        <path className={s.artLine} d={`M136 ${y + 17} C 176 ${y + 17}, 176 ${i < 2 ? 120 : 200}, 208 ${i < 2 ? 120 : 200}`} />
      </g>
    ))}
    {[100, 180].map((y) => (
      <g key={y}>
        <rect className={s.artFillStrong} x="208" y={y} width="104" height="40" rx="10" />
        <rect className={s.artChip} x="224" y={y + 16} width="56" height="8" rx="4" />
        <path className={s.artGuard} d={`M312 ${y + 20} C 336 ${y + 20}, 336 160, 352 160`} />
      </g>
    ))}
    <rect className={s.artFill} x="352" y="86" width="104" height="148" rx="12" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <path className={s.artTick} d={`M368 ${116 + i * 30}l5 5 9-9`} />
        <rect className={s.artChipSoft} x="390" y={110 + i * 30} width={[48, 40, 50, 34][i]} height="8" rx="4" />
      </g>
    ))}
  </svg>
);

/** An operations dashboard: trend line, uptime bar and service status rows. */
const OperationsArt = () => (
  <svg className={s.prowSvg} viewBox="0 0 480 320" aria-hidden="true">
    <rect className={s.artFill} x="40" y="28" width="400" height="264" rx="16" />
    <rect className={s.artChipSoft} x="64" y="50" width="96" height="10" rx="5" />
    {[0, 1, 2].map((i) => (
      <circle key={i} className={s.artChipSoft} cx={392 + i * 14} cy="55" r="4" />
    ))}
    <path className={s.artArea} d="M64 168 L112 150 L160 158 L208 122 L256 134 L304 104 L352 112 L416 86 L416 184 L64 184 Z" />
    <path className={s.artTrend} d="M64 168 L112 150 L160 158 L208 122 L256 134 L304 104 L352 112 L416 86" />
    <circle className={s.artDot} cx="416" cy="86" r="5" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(0 ${208 + i * 26})`}>
        <circle className={i === 2 ? s.artDot : s.artChip} cx="72" cy="0" r="5" />
        <rect className={s.artChipSoft} x="88" y="-4" width={[120, 96, 140][i]} height="8" rx="4" />
        <rect className={s.artFillStrong} x="300" y="-6" width="116" height="12" rx="6" />
        <rect className={s.artChip} x="300" y="-6" width={[108, 112, 92][i]} height="12" rx="6" />
      </g>
    ))}
  </svg>
);

/** Three stacked layers inside a guardrail: the landing-zone drawing, at panel size. */
const PlatformArt = () => (
  <svg className={s.prowSvg} viewBox="0 0 480 320" aria-hidden="true">
    <path className={s.artGuard} d="M48 40v240M432 40v240" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(0 ${56 + i * 72})`}>
        <rect className={i === 0 ? s.artFillStrong : s.artFill} x="72" y="0" width="336" height="56" rx="12" />
        <rect className={s.artChip} x="96" y="22" width={[88, 120, 64][i]} height="12" rx="6" />
        <rect className={s.artChipSoft} x={[200, 232, 176][i]} y="22" width={[56, 72, 112][i]} height="12" rx="6" />
        <circle className={s.artDot} cx="380" cy="28" r="6" />
      </g>
    ))}
  </svg>
);

const PRACTICE_ART: Record<string, () => ReactNode> = {
  "cloud-consulting": PlatformArt,
  devops: PipelineArt,
  "cloud-security": RingsArt,
  compliance: ControlArt,
  "managed-cloud-services": OperationsArt,
};

export function PracticeRows({ practices, anchors }: { practices: readonly PracticeRow[]; anchors?: boolean }) {
  return (
    <ol className={s.prows}>
      {practices.map((p, i) => {
        const Art = PRACTICE_ART[p.slug] ?? PlatformArt;
        return (
          <li key={p.slug} id={anchors ? p.slug : undefined} className={s.prow} data-reveal="">
            <div className={s.prowText}>
              <span className={s.prowIndex}>{`0${i + 1}`}</span>
              <span className={s.prowTag}>{p.tagline}</span>
              <Heading as="h3" size="h2">
                {p.title}
              </Heading>
              <p>{p.text}</p>
              {p.links ? (
                <ul className={s.prowChips} aria-label={`${p.title} capabilities`}>
                  {p.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              ) : p.chips && (
                <ul className={s.prowChips}>
                  {p.chips.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}
              <Link href={p.href} className={s.prowLink} aria-label={`Explore ${p.title}`}>
                Explore the practice <Arrow />
              </Link>
            </div>
            <div className={s.prowArt}>
              <Art />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Compliance: links as rows, and how a requirement becomes evidence ---------- */

const FLOW = [
  { label: "Requirement", text: "Access to regulated data is restricted and logged." },
  { label: "Control", text: "Identity policy and logging, defined as code." },
  { label: "Check", text: "Policy evaluated on every change, and continuously after." },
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
      <figure className={s.flow} data-reveal="">
        <figcaption>How one requirement is handled</figcaption>
        <ol>
          {FLOW.map((f, i) => (
            <li key={f.label}>
              <span className={s.flowNode}>{`0${i + 1}`}</span>
              <span>
                <b>{f.label}</b>
                {f.text}
              </span>
            </li>
          ))}
        </ol>
      </figure>
    </div>
  );
}

/* ---------- Outputs: each with a small drawing of the artifact ---------- */

const ARTIFACT_ART: Record<string, ReactNode> = {
  Design: (
    <>
      <rect className={s.artFill} x="14" y="12" width="132" height="22" rx="5" />
      <rect className={s.artFillStrong} x="14" y="44" width="60" height="34" rx="5" />
      <rect className={s.artFill} x="86" y="44" width="60" height="34" rx="5" />
      <path className={s.artLine} d="M44 34v10M116 34v10" />
    </>
  ),
  Controls: (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(0 ${i * 17})`}>
          <rect className={s.artChipSoft} x="14" y="14" width="46" height="9" rx="4.5" />
          <path className={s.artLine} d="M66 18.500h22" />
          <rect className={i === 1 ? s.artChip : s.artFillStrong} x="94" y="14" width="52" height="9" rx="4.5" />
        </g>
      ))}
    </>
  ),
  Evidence: (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(0 ${i * 17})`}>
          <rect className={s.artFillStrong} x="14" y="13" width="11" height="11" rx="3" />
          <path className={s.artTick} d="M16.500 18.500l2.200 2.200 4-4.400" />
          <rect className={s.artChipSoft} x="34" y="14" width={[96, 72, 104, 60][i]} height="9" rx="4.500" />
        </g>
      ))}
    </>
  ),
  Operations: (
    <>
      <path className={s.artLine} d="M14 78h132" />
      {[30, 46, 24, 54, 38, 60, 44].map((h, i) => (
        <rect key={i} className={i === 5 ? s.artChip : s.artFillStrong} x={18 + i * 18} y={76 - h} width="11" height={h} rx="3" />
      ))}
    </>
  ),
};

export function OutputArtifacts({ items }: { items: readonly { label: string; title: string; text: string }[] }) {
  return (
    <ul className={s.artifacts}>
      {items.map((item) => (
        <li key={item.title} data-reveal="">
          <svg className={s.artifactArt} viewBox="0 0 160 90" aria-hidden="true">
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

export function EngagementPanels({ items }: { items: readonly { label: string; title: string; text: string }[] }) {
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

export function InsightsFeature({ posts }: { posts: readonly { href: string; category: string; title: string }[] }) {
  const [first, ...rest] = posts;
  if (!first) return null;
  return (
    <div className={s.insights}>
      <Link href={first.href} className={s.insightLead} data-reveal="">
        <span className={s.index}>{first.category}</span>
        <Heading as="h3" size="h2">
          {first.title}
        </Heading>
        <span className={s.more}>
          Read the article <Arrow />
        </span>
      </Link>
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
