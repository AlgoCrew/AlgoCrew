import { BOUNDARY_STATEMENT, FRAMEWORK_NAMES, frameworks, liveFrameworks } from "./frameworks";
import { isServiceLive, servicePath, services } from "./pillars";
import { PLATFORM_NAMES, livePlatforms, nameAnchor, platforms } from "./platforms";
import { site } from "./site";

/**
 * Header, drawer and footer menus (docs/website-transformation/04 §8–9).
 *
 * One source for all three, built from the same gated data as the pages and the sitemap,
 * so a menu can never link to a page that is not published.
 */

export type NavLink = {
  label: string;
  href: string;
  descriptor?: string;
  /** Listed in the mobile drawer even though it is an in-page anchor (named platforms and frameworks). */
  drawer?: boolean;
};
export type NavColumn = { heading: string; href?: string; links: NavLink[]; chips?: NavLink[] };
export type NavFeature = { label: string; text: string; href: string };
export type NavItem = {
  id: string;
  label: string;
  /** Hub page. Used as the link when the item has no panel, and as "View all" inside the panel. */
  href: string;
  columns?: NavColumn[];
  feature?: NavFeature;
  footerLink?: NavLink;
};

/**
 * `all: true` ignores every gate and returns the full approved menu (04 §8).
 * It exists only for the internal review page; nothing public may pass it.
 */
export type NavOptions = { all?: boolean };
const pick = ({ all }: NavOptions = {}) => ({
  services: all ? services : services.filter(isServiceLive),
  platforms: all ? platforms : livePlatforms(),
  frameworks: all ? frameworks : liveFrameworks(),
  trust: all || site.trustPageVerified,
});
type Picked = ReturnType<typeof pick>;

/** Frameworks listed under "Security frameworks" in the menu; the rest go under "Industry & privacy". */
const SECURITY_FRAMEWORKS = ["SOC 2", "NIST CSF", "NIST SP 800-53", "ISO/IEC 27001", "CIS Benchmarks"];

/** Compliance services listed in the menu and the footer. */
const GOVERNANCE_IDS = ["cloud-governance", "policy-controls", "risk-management", "audit-readiness"];

export const PRIMARY_CTA: NavLink = { label: "Discuss Your Cloud Strategy", href: "/contact" };
export const PRIMARY_CTA_SHORT: NavLink = { label: "Talk to us", href: "/contact" };

/** Company pages that exist in release 1. /trust is gated on V-14. */
const companyLinks = (p: Picked): NavLink[] => [
  { label: "About", href: "/about", descriptor: "Who we are and where we work from" },
  { label: "Our Approach", href: "/our-approach", descriptor: "Method, engagement models and FAQ" },
  ...(p.trust
    ? [{ label: "Trust & Security", href: "/trust", descriptor: "How we protect your environments and data" }]
    : []),
  { label: "Careers", href: "/careers", descriptor: "Cloud, DevOps and security roles" },
  { label: "Contact", href: "/contact", descriptor: "Talk to the team" },
];

const frameworkLinks = (p: Picked): NavLink[] =>
  p.frameworks.map((f) => ({ label: f.name, href: `/compliance/${f.slug}`, descriptor: f.menuDescriptor }));

/** Every named framework: its page when live, else its tile on /compliance. */
const namedFrameworkLinks = (p: Picked): NavLink[] => {
  const live = new Set<string>(p.frameworks.map((f) => f.slug));
  return FRAMEWORK_NAMES.map((f) => ({
    label: f.name,
    descriptor: f.scope,
    href: "slug" in f && live.has(f.slug) ? `/compliance/${f.slug}` : `/compliance#${nameAnchor(f.name)}`,
    drawer: true,
  }));
};

/** Every named platform: its page when live, else its tile on /cloud-platforms. */
const namedPlatformLinks = (p: Picked): NavLink[] => {
  const live = new Set<string>(p.platforms.map((x) => x.slug));
  return PLATFORM_NAMES.map((x) => ({
    label: x.name,
    descriptor: x.scope,
    href: "slug" in x && live.has(x.slug) ? `/cloud-platforms/${x.slug}` : `/cloud-platforms#${nameAnchor(x.name)}`,
    drawer: true,
  }));
};

const platformLinks = (p: Picked): NavLink[] =>
  p.platforms.map((p) => ({ label: p.name, href: `/cloud-platforms/${p.slug}`, descriptor: p.menuDescriptor }));

/** One mega-menu column per live pillar. Capability links point to a standalone page when one is live, else to the anchor. */
const serviceColumns = (p: Picked): NavColumn[] =>
  p.services
    .filter((s) => s.kind === "pillar")
    .map((pillar) => {
      const path = servicePath(pillar);
      const links = pillar.capabilities
        .filter((c) => c.inMenu)
        .map((c) => {
          const page = c.page ? p.services.find((s) => s.slug === c.page) : undefined;
          return { label: page?.title ?? c.title, href: page ? servicePath(page) : `${path}#${c.id}`, descriptor: c.descriptor };
        });
      const column: NavColumn = { heading: pillar.title, href: path, links };
      if (pillar.slug === "compliance") column.chips = frameworkLinks(p).map(({ label, href }) => ({ label, href }));
      return column;
    });

export const headerNav = (options?: NavOptions): NavItem[] => {
  const p = pick(options);
  const items: NavItem[] = [];

  const columns = serviceColumns(p);
  items.push({
    id: "services",
    label: "Services",
    href: "/services",
    columns: columns.length ? columns : undefined,
    feature: {
      label: "How we work",
      text: "Assess → Architect → Implement → Manage → Optimize, with security at every step.",
      href: "/our-approach",
    },
    footerLink: { label: "Explore Our Capabilities", href: "/services" },
  });

  // Owner request (2026-12-18): the platforms we work on are always listed, linked to their tiles until their pages are live.
  const named = namedPlatformLinks(p);
  items.push({
    id: "platforms",
    label: "Cloud Platforms",
    href: "/cloud-platforms",
    columns: [
      { heading: "Public cloud", links: named.slice(0, 5) },
      {
        heading: "Private & hybrid",
        links: [
          ...named.slice(5),
          { label: "Multi-cloud overview", href: "/cloud-platforms", descriptor: "How we choose, combine and govern platforms" },
        ],
      },
    ],
    // 04 §8.3: partner badges go here only for statuses actually held (V-01). Until then, this fallback.
    feature: p.services.some((sv) => sv.slug === "cloud-consulting")
      ? {
          label: "Hybrid & Multi-Cloud",
          text: "One method and consistent governance across clouds and data centers.",
          href: "/services/cloud-consulting#hybrid-multi-cloud",
        }
      : undefined,
    footerLink: PRIMARY_CTA,
  });

  const compliance = p.services.find((s) => s.slug === "compliance");
  if (compliance) {
    const fw = namedFrameworkLinks(p);
    const governance: NavColumn = {
      heading: "Governance & Readiness",
      links: compliance.capabilities
        .filter((c) => GOVERNANCE_IDS.includes(c.id))
        .map((c) => ({ label: c.title, href: `/compliance#${c.id}`, descriptor: c.descriptor })),
    };
    items.push({
      id: "compliance",
      label: "Compliance",
      href: "/compliance",
      columns: [
        { heading: "Security frameworks", links: fw.filter((l) => SECURITY_FRAMEWORKS.includes(l.label)) },
        { heading: "Industry & privacy", links: fw.filter((l) => !SECURITY_FRAMEWORKS.includes(l.label)) },
        governance,
      ],
      feature: { label: "Our role", text: BOUNDARY_STATEMENT, href: "/compliance#boundaries" },
      footerLink: { label: "View all compliance services", href: "/compliance" },
    });
  }

  items.push({ id: "insights", label: "Insights", href: "/blog" });
  items.push({
    id: "company",
    label: "Company",
    href: "/about",
    columns: [{ heading: "Company", links: companyLinks(p) }],
    footerLink: PRIMARY_CTA,
  });

  return items;
};

/** Shorter names for the footer, so each link stays on one line. */
const FOOTER_LABELS: Record<string, string> = {
  "cloud-consulting": "Cloud Consulting",
  "cloud-migration": "Cloud Migration",
  devops: "DevOps",
  "cloud-security": "Cloud Security",
  "managed-cloud-services": "Managed Cloud",
  "policy-controls": "Policy & Controls",
};

/** Footer columns (04 §9). Gated pages that are not live are left out, never shown disabled. */
export const footerNav = (options?: NavOptions): NavColumn[] => {
  const p = pick(options);
  const live = p.services;
  const compliance = live.find((s) => s.slug === "compliance");
  const columns: NavColumn[] = [
    {
      heading: "Services",
      links: [
        ...live.filter((s) => s.slug !== "compliance").map((s) => ({ label: FOOTER_LABELS[s.slug] ?? s.title, href: servicePath(s) })),
        { label: "All services", href: "/services" },
      ],
    },
    {
      heading: "Cloud Platforms",
      // Verified platforms first; the rest are sections that exist whatever is verified.
      links: [
        ...platformLinks(p).map(({ label, href }) => ({ label, href })),
        { label: "Multi-cloud overview", href: "/cloud-platforms" },
        { label: "Landing zones", href: "/cloud-platforms#architecture" },
        ...(live.some((s) => s.slug === "cloud-consulting")
          ? [{ label: "Hybrid & Multi-Cloud", href: "/services/cloud-consulting#hybrid-multi-cloud" }]
          : []),
        { label: "Platform operations", href: "/cloud-platforms#operations" },
      ],
    },
  ];
  if (compliance) {
    columns.push({
      heading: "Compliance",
      // Verified frameworks first, then the governance services the menu also lists.
      links: [
        { label: "Compliance overview", href: "/compliance" },
        ...frameworkLinks(p).map(({ label, href }) => ({ label, href })),
        ...compliance.capabilities
          .filter((c) => GOVERNANCE_IDS.includes(c.id))
          .map((c) => ({ label: FOOTER_LABELS[c.id] ?? c.title, href: `/compliance#${c.id}` })),
      ],
    });
  }
  columns.push({
    heading: "Company",
    links: [
      ...companyLinks(p).map(({ label, href }) => ({ label, href })),
      { label: "Insights", href: "/blog" },
    ],
  });
  return columns;
};

export const legalNav: NavLink[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms" },
];
