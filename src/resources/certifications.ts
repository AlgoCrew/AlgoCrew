/**
 * Certifications held on the team. Public badges sent by the owner and checked with the issuer on
 * 2026-12-28 (all three valid). Owner's rule: never show or store the holder's name, the badge
 * artwork or a link to it. An expired certification leaves the site at the next build.
 */
export type Certification = {
  code: string;
  name: string;
  /** What the exam covers, as it matters to a client. */
  text: string;
  /** ISO date the certification lapses. */
  validTo: string;
  /** Waves in the engraved ring, so no two seals are alike. */
  waves: number;
};

export const certificationIssuer = "The Linux Foundation";

const CERTIFICATIONS: readonly Certification[] = [
  {
    code: "CKA",
    name: "Certified Kubernetes Administrator",
    text: "Runs the cluster: installation, networking, storage, maintenance and troubleshooting.",
    validTo: "2028-04-04",
    waves: 7,
  },
  {
    code: "CKAD",
    name: "Certified Kubernetes Application Developer",
    text: "Ships on it: workloads designed, configured, observed and exposed the Kubernetes way.",
    validTo: "2028-03-27",
    waves: 12,
  },
  {
    code: "CKS",
    name: "Certified Kubernetes Security Specialist",
    text: "Secures it: containers and clusters hardened through build, deployment and runtime.",
    validTo: "2028-04-25",
    waves: 18,
  },
];

export const validCertifications = (now = new Date()): Certification[] =>
  CERTIFICATIONS.filter((c) => new Date(c.validTo) > now);
