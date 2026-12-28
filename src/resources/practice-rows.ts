import { type Service, servicePath } from "./pillars";

/**
 * Copy for the large practice rows (homepage, /services).
 * The pillar's own line is the tagline; these add the sentence under the name.
 * The points are deliverables from pillars.ts, shortened to two lines, each behind one large word.
 */
/** The sentence under each practice name; the pillar's own line is the tagline above it. */
const ROW_TEXT: Record<string, string> = {
  "cloud-consulting": "Strategy, target architecture and landing zones, then migration in planned waves, with every decision written down.",
  devops: "Pipelines, infrastructure as code and platform engineering, with security checks built into each stage rather than added at the end.",
  "cloud-security": "Identity, segmentation, detection and remediation, designed around how your cloud is actually used.",
  compliance: "Each requirement mapped once to a shared control, and each control producing dated evidence your assessor can open.",
  "managed-cloud-services": "Monitoring, cost control, backup and recovery, run to an agreed scope with clear, regular reporting.",
};

const ROW_POINTS: Record<string, readonly (readonly [word: string, deliverable: string])[]> = {
  "cloud-consulting": [
    ["Code", "Target architecture as diagrams and code"],
    ["VPC", "A secure base: network, identity and guardrails"],
    ["Waves", "Roadmap ordered by value and risk"],
  ],
  devops: [
    ["CI/CD", "Pipeline templates every service can adopt"],
    ["IaC", "Infrastructure modules with tests and documentation"],
    ["SLO", "Reliability targets, and runbooks to meet them"],
  ],
  "cloud-security": [
    ["RBAC", "Who can access what: roles, groups, admin rights"],
    ["SIEM", "What is watched, and who gets the alert"],
    ["P1", "Findings list with owners and due dates"],
  ],
  compliance: [
    ["GRC", "Control map from each requirement to its check"],
    ["PaC", "Your rules written as code and checked"],
    ["Audit", "Evidence index: what each record proves"],
  ],
  "managed-cloud-services": [
    ["Ops", "Report on incidents, changes, cost and posture"],
    ["RTO", "Restore tests: how fast you are back"],
    ["FinOps", "Cost review with actions and owners"],
  ],
};

export const practiceRow = (p: Service) => ({
  slug: p.slug,
  href: servicePath(p),
  title: p.title,
  tagline: p.line,
  text: ROW_TEXT[p.slug] ?? p.line,
  points: ROW_POINTS[p.slug] ?? [],
});
