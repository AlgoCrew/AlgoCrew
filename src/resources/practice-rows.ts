import { type Service, servicePath } from "./pillars";

/**
 * Copy for the large practice rows (homepage, /about, /services).
 * The pillar's own line is the tagline; these add the sentence and tags under the name.
 */
/** Capability tags shown as pills on each practice row. */
const CHIPS: Record<string, string[]> = {
  "cloud-consulting": ["Architecture", "Landing zones", "Migration", "Multi-cloud"],
  devops: ["CI/CD", "Infrastructure as code", "Kubernetes", "Platform engineering"],
  "cloud-security": ["Zero Trust", "IAM", "Segmentation", "Detection"],
  compliance: ["Governance", "Control mapping", "Evidence", "Audit readiness"],
  "managed-cloud-services": ["Monitoring", "Cost", "Backup & DR", "Reporting"],
};
/** The sentence under each practice name; the pillar's own line is the tagline above it. */
const ROW_TEXT: Record<string, string> = {
  "cloud-consulting": "Strategy, target architecture and landing zones, then migration in planned waves, with every decision written down.",
  devops: "Pipelines, infrastructure as code and platform engineering, with security checks built into each stage rather than added at the end.",
  "cloud-security": "Identity, segmentation, detection and remediation, designed around how your cloud is actually used.",
  compliance: "Each requirement mapped once to a shared control, and each control producing dated evidence your assessor can open.",
  "managed-cloud-services": "Monitoring, cost control, backup and recovery, run to an agreed scope with clear, regular reporting.",
};

export const practiceRow = (p: Service) => ({
  slug: p.slug,
  href: servicePath(p),
  title: p.title,
  tagline: p.line,
  text: ROW_TEXT[p.slug] ?? p.line,
  chips: CHIPS[p.slug],
});
