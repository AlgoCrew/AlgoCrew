/**
 * Certifications held on the team. Owner's rule: never show or store the holder's name, the badge artwork or a link to it.
 *
 * Kubernetes: badges checked with the issuer on 2026-12-28; an expired one leaves the site at the next build.
 * AWS and Azure: stated by the owner on 2026-12-28; no badge or expiry date has been seen. Left out on purpose: Azure
 * DevOps Engineer Expert, which Microsoft retires on 2027-02-01.
 */
export type Certification = {
  name: string;
  /** The exam's short name, or the provider's level. */
  level: string;
  /** ISO date the certification lapses, when known. */
  validTo?: string;
};
export type CertificationGroup = {
  provider: string;
  /** File name in /images/technologies. */
  logo: "kubernetes" | "aws" | "azure-mark";
  items: readonly Certification[];
};

const GROUPS: readonly CertificationGroup[] = [
  {
    provider: "Kubernetes",
    logo: "kubernetes",
    items: [
      { name: "Administrator", level: "CKA", validTo: "2028-04-04" },
      { name: "Application Developer", level: "CKAD", validTo: "2028-03-27" },
      { name: "Security Specialist", level: "CKS", validTo: "2028-04-25" },
    ],
  },
  {
    provider: "Amazon Web Services",
    logo: "aws",
    items: [
      { name: "Solutions Architect", level: "Professional" },
      { name: "DevOps Engineer", level: "Professional" },
      { name: "Security", level: "Specialty" },
    ],
  },
  {
    provider: "Microsoft Azure",
    logo: "azure-mark",
    items: [
      { name: "Solutions Architect", level: "Expert" },
      { name: "Cybersecurity Architect", level: "Expert" },
      { name: "Administrator", level: "Associate" },
    ],
  },
];

export const validCertifications = (now = new Date()): CertificationGroup[] =>
  GROUPS.map((g) => ({ ...g, items: g.items.filter((c) => !c.validTo || new Date(c.validTo) > now) })).filter(
    (g) => g.items.length > 0,
  );
