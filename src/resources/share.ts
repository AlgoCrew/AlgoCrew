import type { Metadata } from "next";
import { baseURL } from "@/resources/base";

/**
 * Images for link previews (og:image) and Google Images (sitemap.ts). Files: public/images/algocrew, 1200 × 630 for previews.
 * The documents in them are the site's own samples and say so.
 */
const DEFAULT = ["cloud-engineering-devsecops-compliance", "AlgoCrew: secure, scalable cloud infrastructure, DevSecOps and compliance"] as const;
const BY_PRACTICE: Record<string, readonly [file: string, alt: string]> = {
  "cloud-consulting": ["cloud-consulting-engineering", "Sample landing zone diagram: identity, guardrails, network hub and environments"],
  devops: ["devops-devsecops", "Sample DevSecOps pipeline run with secret scan, SBOM, image signature and policy check"],
  "cloud-security": ["cloud-security", "Sample cloud security findings register with severity, owner and due date"],
  compliance: ["compliance-governance", "Sample control map from controls and evidence to SOC 2, ISO 27001 and HIPAA"],
  "managed-cloud-services": ["managed-cloud-services", "Sample cloud operations report: incidents, changes, cost and posture"],
};

const urlOf = (file: string) => `${baseURL}/images/algocrew/algocrew-${file}.jpg`;

/** Preview image of a practice, or the site's own. */
export const shareImage = (practice = "") => urlOf((BY_PRACTICE[practice] ?? DEFAULT)[0]);

/** Homepage screenshots, listed in the sitemap for Google Images. */
export const SCREENSHOTS = ["kubernetes-platforms", "zero-trust-security-pipeline", "devops-sample-pipeline-run", "devsecops-lifecycle-stages"].map(urlOf);

/** A page's whole Open Graph entry: Next.js replaces the layout's instead of merging, which had dropped the image. */
export const openGraph = (title: string, description: string, url: string, practice = ""): Metadata["openGraph"] => ({
  type: "website",
  locale: "en_US",
  siteName: "AlgoCrew",
  title,
  description,
  url,
  images: [{ url: shareImage(practice), width: 1200, height: 630, alt: (BY_PRACTICE[practice] ?? DEFAULT)[1] }],
});
