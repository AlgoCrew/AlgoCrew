import type { CSSProperties } from "react";
import { Heading } from "@/components/ui";
import s from "./deliverableDocs.module.scss";

/**
 * "What you get": one card per deliverable with the top of a sample document under its name.
 * The documents are invented sample content, so each says "Sample"; they are decorative (the name says what it is).
 */

/** What it is, a detail, and its state; a state marked `!` is still open. */
type Row = readonly [what: string, detail: string, state: string];
/** A bar on the wave plan: first week and number of weeks, out of twelve. */
type Bar = readonly [what: string, from: number, weeks: number];
export type Doc = { name: string; rows: readonly Row[] } | { name: string; bars: readonly Bar[] };

/** In the order of each service's `deliverables` in pillars.ts. */
const DOCS: Record<string, readonly Doc[]> = {
  "cloud-migration": [
    {
      name: "Workload inventory",
      rows: [
        ["Order service", "3 dependencies", "Wave 1"],
        ["File storage", "1 dependency", "Wave 1"],
        ["Customer database", "5 dependencies", "Wave 2"],
        ["Reporting jobs", "4 dependencies", "Wave 3"],
      ],
    },
    { name: "Wave plan", bars: [["Pilot", 0, 3], ["Wave 1", 2, 4], ["Wave 2", 5, 4], ["Wave 3", 8, 4]] },
    {
      name: "Landing zone",
      rows: [
        ["Network hub", "Firewall, DNS, private links", "Ready"],
        ["Production", "Workloads, backups", "Ready"],
        ["Staging", "Workloads, test data", "Ready"],
        ["Shared services", "Logs, keys", "!In review"],
      ],
    },
    {
      name: "Validation record",
      rows: [
        ["Row counts", "Source and target", "Match"],
        ["Checksums", "All tables", "Match"],
        ["Application test", "Main user journeys", "Passed"],
        ["Business sign-off", "Service owner", "!Waiting"],
      ],
    },
  ],
  devsecops: [
    {
      name: "Pipeline definition",
      rows: [
        ["Secret scan", "Any match", "Blocks"],
        ["Dependency scan", "High and above", "Blocks"],
        ["Image scan", "High and above", "Blocks"],
        ["License check", "Exception, 30 days", "!Warns"],
      ],
    },
    {
      name: "Policy library",
      rows: [
        ["No public storage", "Before deployment", "Enforced"],
        ["Encryption at rest", "Before deployment", "Enforced"],
        ["Approved regions", "Before deployment", "Enforced"],
        ["Required tags", "After deployment", "!Reports"],
      ],
    },
    {
      name: "Control map",
      rows: [
        ["Image signature", "Change control", "Mapped"],
        ["Access review", "Access control", "Mapped"],
        ["Log retention", "Audit logging", "Mapped"],
      ],
    },
    {
      name: "Evidence index",
      rows: [
        ["Scan results", "Evidence store", "1 year"],
        ["Approvals", "Change record", "1 year"],
        ["Restore tests", "Evidence store", "1 year"],
      ],
    },
    {
      name: "Runbook",
      rows: [
        ["Leaked secret", "Security team", "Tested"],
        ["Failed gate", "Service team", "Tested"],
        ["Expired exception", "Platform team", "!Draft"],
      ],
    },
  ],
  compliance: [
    {
      name: "Control map",
      rows: [
        ["Access control", "Access review", "Mapped"],
        ["Audit logging", "Log export", "Mapped"],
        ["Encryption", "Key inventory", "Mapped"],
        ["Restore testing", "Restore record", "Mapped"],
      ],
    },
    {
      name: "Policy library",
      rows: [
        ["No public storage", "Before deployment", "Enforced"],
        ["Encryption at rest", "Before deployment", "Enforced"],
        ["Approved regions", "Before deployment", "Enforced"],
        ["Required tags", "After deployment", "!Reports"],
      ],
    },
    {
      name: "Evidence index",
      rows: [
        ["Access review", "Evidence store", "Quarterly"],
        ["Log export", "Evidence store", "Daily"],
        ["Restore record", "Evidence store", "Quarterly"],
        ["Approval record", "Change record", "Per change"],
      ],
    },
    {
      name: "Risk register",
      rows: [
        ["Standing admin access", "Identity team", "Treated"],
        ["Single-region backup", "Platform team", "!In progress"],
        ["Unowned alerts", "Operations", "!In progress"],
        ["Old encryption keys", "Security team", "Treated"],
      ],
    },
  ],
};
/* The approach page shows one document per kind of output. */
DOCS["our-approach"] = [
  DOCS["cloud-migration"][2],
  DOCS.compliance[0],
  DOCS.compliance[2],
  {
    name: "Operations report",
    rows: [
      ["Incidents", "Queue backlog", "Closed"],
      ["Changes", "Database patch", "Applied"],
      ["Cost", "Idle test servers", "!Scheduled"],
      ["Posture", "Two findings", "!Open"],
    ],
  },
];

/** The top of one sample document; its lower edge is meant to be cut off by the card around it. */
export function SampleDoc({ doc }: { doc: Doc }) {
  return (
    <div className={s.doc} aria-hidden="true">
      <div className={s.title}>
        <b>{doc.name}</b>
        <span>Sample</span>
      </div>
      {"rows" in doc ? (
        <ul className={s.rows}>
          {doc.rows.map(([what, detail, state]) => (
            <li key={what}>
              <b>{what}</b>
              <span>{detail}</span>
              <em data-open={state.startsWith("!") || undefined}>{state.replace("!", "")}</em>
            </li>
          ))}
        </ul>
      ) : (
        <ul className={s.bars}>
          {doc.bars.map(([what, from, weeks]) => (
            <li key={what}>
              <b>{what}</b>
              <i style={{ "--from": from, "--weeks": weeks } as CSSProperties} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DeliverableDocs({ slug, title, items }: { slug: string; title: string; items: readonly string[] }) {
  return (
    <div className={s.panel} data-tone="dark">
      <div className={s.head}>
        <Heading as="h2">{title}</Heading>
        <p>Samples of what we hand over.</p>
      </div>
      <ul className={s.cards} data-five={items.length === 5 || undefined}>
        {items.map((item, i) => {
          const doc = DOCS[slug]?.[i];
          return (
            <li key={item} data-reveal="">
              <Heading as="h3">{item}</Heading>
              {doc && <SampleDoc doc={doc} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
