import type { CSSProperties, ReactNode } from "react";
import { Heading, Lead } from "@/components/ui";
import ui from "@/components/ui/ui.module.scss";
import { site } from "@/resources/site";
import { HeroSlider } from "./HeroSlider";
import s from "./home.module.scss";

/**
 * Homepage hero (docs/website-transformation/18-hero-upgrade-plan.md): full-screen photos (the
 * founder first), each with its own headline and three facts, and one action. `data-hero` makes the site header clear over the photos.
 * Scrolling moves through the photos.
 * Photos 2 and 3 are generated places, never people: no invented team.
 */
export function HomeHero({
  title,
  lead,
  actions,
  practiceCount,
}: {
  title: string;
  lead: ReactNode;
  actions: ReactNode;
  practiceCount: number;
}) {
  const { founder } = site;
  const caption = [founder.name, founder.title, site.brand].filter(Boolean).join(", ");
  // Slides 2 and 3 only name work described on the live practice pages (pillars.ts).
  const slides = [
    {
      src: founder.heroPhoto,
      alt: founder.name ? caption : `The founder of ${site.brand}`,
      caption,
      word: "DevSecOps",
      title,
      lead,
      facts: [
        { value: site.foundingYear, label: "Working\nsince" },
        { value: practiceCount, label: "Practices, one\naccountable team" },
        { value: site.responseTime && 1, label: "Business day\nto reply" },
      ].filter((f) => f.value),
    },
    {
      src: "/images/hero/secure-rack.webp",
      alt: "",
      word: "Zero Trust",
      title: "Zero Trust Security in Every Pipeline.",
      lead: "Least-privilege identities, signed artifacts and policy as code, checked before anything reaches production.",
      facts: [
        { value: "IAM", label: "Time-bound\naccess" },
        { value: "SBOM", label: "For every\nbuild" },
        { value: "IaC", label: "Scanned\nbefore deploy" },
      ],
    },
    {
      src: "/images/hero/scale-city.webp",
      alt: "",
      word: "Kubernetes",
      title: "Kubernetes Platforms Built to Scale.",
      lead: "Hardened clusters, infrastructure as code and paved paths, so a team can ship a new service without opening a ticket.",
      facts: [
        { value: "K8s", label: "Hardened\nclusters" },
        { value: "IaC", label: "Environments\nin code" },
        { value: "CI/CD", label: "Security\nbuilt in" },
      ],
    },
  ];
  const layer = (i: number) => ({ "--i": i }) as CSSProperties;

  return (
    <div className={s.heroTrack}>
      <div className={`${ui.dark} ${s.hero}`} data-hero>
        <HeroSlider slides={slides.map(({ src, alt, word, caption }) => ({ src, alt, word, caption }))} />
        <div className={s.heroInner}>
          <div className={s.heroCopy}>
            {/* Every slide's copy stays in the page for search engines and screen readers; CSS shows one. */}
            <div className={s.heroStack}>
              {slides.map((slide, i) => (
                <div key={slide.word} className={s.heroLayer} style={layer(i)}>
                  <Heading as={i === 0 ? "h1" : "h2"} size="display">
                    {slide.title}
                  </Heading>
                  <Lead>{slide.lead}</Lead>
                </div>
              ))}
            </div>
            {actions}
            <div className={`${s.heroStack} ${s.factStack}`}>
              {slides.map((slide, i) => (
                <dl key={slide.word} className={`${s.heroLayer} ${s.facts}`} style={layer(i)}>
                  {slide.facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Scope, method and role: proof that needs nobody's permission (07 §7, amended). */
const SCOPE = [
  {
    title: "Focused scope",
    text: "Cloud engineering, DevOps and DevSecOps, cloud security, compliance and governance. Nothing else.",
    icon: (
      <>
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="0.8" />
      </>
    ),
  },
  {
    title: "One method",
    text: "Assess, architect, implement, manage, optimize, with security applied at every step.",
    icon: <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4h-4" />,
  },
  {
    title: "Clear role",
    text: "We implement and evidence technical controls. Your auditor or assessor certifies.",
    icon: (
      <>
        <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
  },
];

export function ScopeStrip() {
  return (
    <ul className={s.scope} aria-label="Scope, method and role">
      {SCOPE.map((c) => (
        <li key={c.title} className={s.scopeCard}>
          <span className={s.scopeIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24">{c.icon}</svg>
          </span>
          <h3>{c.title}</h3>
          <p>{c.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** One period of a smooth wave across 1440 units; drawn twice so a -50% slide loops seamlessly. */
function wavePath(mid: number, amp: number, shift: number) {
  let d = `M0,${mid}`;
  for (let x = 0; x < 2880; x += 720) {
    const up = ((x / 720 + shift) % 2) === 0 ? -amp : amp;
    d += ` C${x + 240},${mid + up} ${x + 480},${mid + up} ${x + 720},${mid}`;
  }
  return `${d} L2880,120 L0,120 Z`;
}
const WAVES = [wavePath(44, 40, 1), wavePath(64, 34, 0), wavePath(82, 28, 1)];

/**
 * Layered wavy divider drawn over the bottom of the section above it, in the next section's colour:
 * dark by default, `soft` for a tinted section, `light` for white. Decorative.
 */
export function Wave({ soft, light }: { soft?: boolean; light?: boolean }) {
  return (
    <div className={[s.wave, soft && s.waveSoft, light && s.waveLight].filter(Boolean).join(" ")} aria-hidden="true">
      <svg viewBox="0 0 2880 120" preserveAspectRatio="none">
        {WAVES.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </div>
  );
}

/** The prototype's pillar icons: 24px outline, 1.6 stroke. */
const ICONS: Record<string, ReactNode> = {
  "cloud-consulting": <path d="M7 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17.2 9.1 4.5 4.5 0 0 1 17 18H7z" />,
  devops: <path d="M4 12a4 4 0 0 1 4-4c4 0 4 8 8 8a4 4 0 0 0 0-8c-4 0-4 8-8 8a4 4 0 0 1-4-4z" />,
  "cloud-security": (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  compliance: (
    <>
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4M10 12h5M10 16h5" />
    </>
  ),
  "managed-cloud-services": <path d="M3 12h4l2-6 4 12 2-6h6" />,
};

export function PillarIcon({ slug }: { slug: string }) {
  const icon = ICONS[slug];
  if (!icon) return null;
  return (
    <svg className={s.icon} viewBox="0 0 24 24" aria-hidden="true">
      {icon}
    </svg>
  );
}

export const pillarsClass = s.pillars;
