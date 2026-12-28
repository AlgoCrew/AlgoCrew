import type { Metadata } from "next";
import { Lifecycle } from "@/components/diagrams/Lifecycle";
import { canonical } from "@/components/seo/JsonLd";
import {
  Certifications, ComplianceChain, EngagementPanels, FrameworkCards, FrameworkList, HomeHero, InsightsFeature, PracticeRows,
  ScopeStrip,
} from "@/components/sections";
import {
  BoundaryStatement, Button, ButtonRow, Card, CtaBlock, Faq, Grid, Page, Section, SectionHead, Split, Steps, TextLink,
} from "@/components/ui";
import { blogPosts } from "@/resources/blog";
import { validCertifications } from "@/resources/certifications";
import { ENGAGEMENT_FAQ, ENGAGEMENT_MODELS } from "@/resources/engagement";
import { liveFrameworks } from "@/resources/frameworks";
import { sentenceList } from "@/resources/gating";
import { liveServices, pillars } from "@/resources/pillars";
import { practiceRow } from "@/resources/practice-rows";
import { livePlatforms } from "@/resources/platforms";
import { site } from "@/resources/site";
import { formatDate } from "@/utils/formatDate";

/**
 * Homepage (roadmap T4.04; prototype: docs/website-transformation/prototypes/index.html).
 * Section layouts follow the design refresh (docs/website-transformation/17-design-refresh.md).
 * Gated sections follow the launch states: with no platform verified the platforms section is
 * left out, and with no framework page published the frameworks section is replaced by the
 * governance section.
 */
const TITLE = "AlgoCrew | Cloud Engineering, DevSecOps & Compliance";
const DESCRIPTION =
  "We design, build and run secure cloud platforms, with security controls and compliance evidence built into delivery, from DevSecOps to managed services.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: canonical("/") },
  openGraph: { title: TITLE, description: DESCRIPTION, url: canonical("/"), type: "website" },
};

/** Three retained Insights posts, one per category (07 §9). */
/**
 * Secondary sections, hidden on the homepage to shorten it (owner review, 2026-12-17).
 * Approach, Engagement models and FAQ live on /our-approach; "What you get" moved there (#outputs).
 * Set to true to bring them back.
 */
const SHOW_SECONDARY = false;

const INSIGHTS = ["npm-supply-chain-attacks-2026", "hcp-terraform-incident-december-2026", "aws-reinvent-2026-security-governance"];
const INSIGHT_CATEGORY: Record<string, string> = {
  "npm-supply-chain-attacks-2026": "DevOps & DevSecOps",
  "hcp-terraform-incident-december-2026": "Cloud Security",
  "aws-reinvent-2026-security-governance": "Cloud Security",
};

export default function HomePage() {
  const live = liveServices();
  const practices = pillars().filter((p) => live.includes(p));
  const platforms = livePlatforms();
  const certifications = validCertifications();
  const frameworks = liveFrameworks();
  const posts = INSIGHTS.map((slug) => blogPosts.find((p) => p.slug === slug)).filter((p) => p !== undefined);

  return (
    <Page>
      {/* 1. Hero */}
      <HomeHero
        title="Engineering Secure, Scalable Cloud Infrastructure."
        lead={`We design, build and run cloud platforms${
          platforms.length ? ` on ${sentenceList(platforms.map((p) => p.name))}` : ""
        }, with security controls and compliance evidence built in from the first pipeline.`}
        practiceCount={practices.length}
        certificationCount={certifications.length}
        actions={
          <ButtonRow>
            <Button href="/contact" arrow>
              Discuss Your Cloud Strategy
            </Button>
            {/* Secondary as a quiet link so the primary CTA is the only button competing for the click. */}
            <TextLink href="#capabilities">See what we do</TextLink>
          </ButtonRow>
        }
      />

      {/* 2. Scope, method, role (client logos are on About only, 07 §7) */}
      <Section tight>
        <ScopeStrip />
      </Section>

      {/* 2b. Certifications: proof straight after the hero's Kubernetes slide. Said of the team, not of every engineer. */}
      {certifications.length > 0 && (
        <Section id="certifications">
          <SectionHead
            eyebrow="Certified engineering"
            title="Kubernetes skills, proven in a live cluster."
            lead="Our team holds these certifications. Each one is earned by solving real problems at the command line, not by answering multiple choice."
          />
          <Certifications items={certifications} />
        </Section>
      )}

      {/* 3. Capabilities */}
      <Section tone="soft" id="capabilities">
        <SectionHead
          eyebrow="Capabilities"
          title={"Five practices. One\u00a0accountable team."}
          lead="Start with the one you need. Each shows what you receive at the end."
        />
        <PracticeRows
          practices={practices.map(practiceRow)}
        />
      </Section>

      {/* 4. Cloud platforms: only verified platforms */}
      {platforms.length > 0 && (
        <Section id="platforms">
          <Split>
            <SectionHead eyebrow="Cloud platforms" title="One method across your clouds." />
            <p>
              We work with each platform&apos;s native services first, so what we build is supported, documented and yours
              to run.
            </p>
          </Split>
          <Grid cols="fit">
            {platforms.map((p) => (
              <Card
                key={p.slug}
                href={`/cloud-platforms/${p.slug}`}
                title={p.name}
                chips={p.highlights}
                more={`${p.shortName} capabilities`}
              >
                <p>{p.menuDescriptor}.</p>
              </Card>
            ))}
          </Grid>
        </Section>
      )}

      {/* 5. DevSecOps lifecycle */}
      <Section tone="dark" id="lifecycle">
        <SectionHead
          eyebrow="DevSecOps"
          title="Security is part of every stage, not a gate at the end."
          lead="Open a stage to see its checks."
        />
        <Lifecycle />
      </Section>

      {/* 6. Security & compliance */}
      {frameworks.length > 0 ? (
        <Section id="frameworks">
          <SectionHead eyebrow="Security & compliance" title="Controls and evidence for the frameworks you answer to." />
          <FrameworkCards frameworks={frameworks} />
          <BoundaryStatement />
          <p>
            <TextLink href="/compliance">Compliance &amp; Governance</TextLink>
          </p>
        </Section>
      ) : (
        <Section id="compliance">
          <SectionHead
            eyebrow="Compliance & governance"
            title="Requirements turned into controls and evidence."
            lead="How one rule becomes proof your auditor can open, in four steps."
          />
          <ComplianceChain
            links={[
              { href: "/compliance#cloud-governance", title: "Cloud governance", text: "Account structure, guardrails and policies that apply to every workload." },
              { href: "/compliance#policy-controls", title: "Policy and control implementation", text: "Controls written as code and checked continuously." },
              { href: "/compliance#audit-readiness", title: "Audit readiness", text: "Organized, current evidence your assessor can use." },
            ]}
          >
            {/* No role statement here: "Clear role" under the hero says it, /compliance has it in full. */}
            <FrameworkList compact />
          </ComplianceChain>
        </Section>
      )}

      {SHOW_SECONDARY && (
      <>
      {/* 7. Our approach (also on /our-approach) */}
      <Section tone="soft" id="approach">
        <SectionHead eyebrow="Our approach" title="A method you can picture before you sign." />
        <Steps
          band="Secure · applied at every step"
          items={[
            { title: "Assess", text: "Current estate, risks and requirements. Output: findings and a prioritized plan." },
            { title: "Architect", text: "Target design and guardrails. Output: architecture and control map." },
            { title: "Implement", text: "Build as code, in reviewed increments. Output: working platform and pipelines." },
            { title: "Manage", text: "Operate within a defined scope. Output: operations reports." },
            { title: "Optimize", text: "Cost, performance and posture reviews. Output: tracked improvements." },
          ]}
        />
        <p>
          <TextLink href="/our-approach">How we work</TextLink>
        </p>
      </Section>

      {/* 8b. Engagement models (copy shared with /our-approach) */}
      <Section tone="soft" id="engagement">
        <SectionHead
          eyebrow="Engagement models"
          title="Two ways to work with us."
          lead="Both start the same way: a conversation about your environment, then a proposal."
        />
        <EngagementPanels items={ENGAGEMENT_MODELS} />
        <p>
          <TextLink href="/our-approach#engagement-models">How engagements run</TextLink>
        </p>
      </Section>

      </>
      )}

      {/* 9. Insights */}
      {posts.length > 0 && (
        <Section tone="soft" id="insights">
          <SectionHead eyebrow="Insights" title="Current technical thinking." />
          <InsightsFeature
            posts={posts.map((post) => ({
              href: `/blog/${post.slug}`,
              category: INSIGHT_CATEGORY[post.slug],
              title: post.title,
              excerpt: post.excerpt,
              meta: `${formatDate(post.date)} · ${post.readTime} min read`,
            }))}
          />
          <p>
            <TextLink href="/blog">All insights</TextLink>
          </p>
        </Section>
      )}

      {/* 9b. FAQ (copy shared with /our-approach, which carries the FAQ schema) */}
      {SHOW_SECONDARY && (
        <Section tone="soft" id="faq" tight>
          <Split>
            <SectionHead eyebrow="FAQ" title="Questions about working with us." />
            <Faq items={ENGAGEMENT_FAQ} />
          </Split>
        </Section>
      )}

      {/* 10. Final CTA */}
      <Section id="contact">
        <CtaBlock
          title="Tell us about your environment."
          text={`Share which clouds you run, what you need to secure and which frameworks apply.${
            site.responseTime ? ` ${site.responseTime}` : ""
          }`}
          primary={{ label: "Discuss Your Cloud Strategy", href: "/contact" }}
          steps={[
            { title: "We read it.", text: "Your message goes to the practice that matches your topic." },
            { title: "We reply by email.", text: "With questions, or a time to talk." },
            { title: "We agree a scope.", text: "Before any work starts." },
          ]}
          secondary={site.bookingUrl ? { label: "Book a 30-minute call", href: site.bookingUrl } : undefined}
        />
      </Section>
    </Page>
  );
}
