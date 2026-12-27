import type { ReactNode } from "react";
import { CapabilityRing } from "@/components/diagrams/CapabilityRing";
import { Heading, SectionHead, TextLink } from "@/components/ui";
import s from "./sections.module.scss";

/** Each problem beside the deliverable that answers it. The two lists in pillars.ts share one order. */
export function ProblemPairs({ problems, deliverables }: { problems: readonly string[]; deliverables: readonly string[] }) {
  return (
    <ul className={s.pairs}>
      {problems.map((problem, i) => (
        <li key={problem} data-reveal="">
          <p>
            <small>Today</small>
            {problem}
          </p>
          <p>
            <small>What you get</small>
            {deliverables[i]}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** A practice's capabilities as one open list; the heading stays beside it while it is read. */
export function CapabilityList({
  eyebrow,
  title,
  lead,
  items,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  items: readonly { id: string; title: string; body?: string; tools: readonly string[]; href?: string }[];
}) {
  return (
    <div className={s.capSplit} data-capabilities="">
      <div className={s.capHead}>
        <SectionHead eyebrow={eyebrow} title={title} lead={lead} />
        <CapabilityRing className={s.capRing} />
      </div>
      <ul className={s.caps} data-steps="">
        {items.map((c) => (
          <li key={c.id} id={c.id} data-step="" data-reveal="">
            <Heading as="h3">{c.title}</Heading>
            <p>{c.body}</p>
            {c.tools.length > 0 && <p className={s.capTools}>{c.tools.join(" · ")}</p>}
            {c.href && <TextLink href={c.href}>{`Explore ${c.title}`}</TextLink>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Thin definition row under a capability hero. Items with no value are left out. */
export function GlanceRow({ items }: { items: readonly { term: string; value?: ReactNode }[] }) {
  const shown = items.filter((i) => i.value);
  if (!shown.length) return null;
  return (
    <dl className={s.glance}>
      {shown.map((item) => (
        <div key={item.term}>
          <dt>{item.term}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
