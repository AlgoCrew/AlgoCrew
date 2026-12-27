import Link from "next/link";
import { DefenseInDepth } from "@/components/diagrams/DefenseInDepth";
import { Lifecycle } from "@/components/diagrams/Lifecycle";
import { JumpLinks } from "@/components/layout";
import { JsonLd, serviceSchema } from "@/components/seo/JsonLd";
import { CapabilityList, FrameworkQuickLinks, PageHero, ProblemPairs } from "@/components/sections";
import sec from "@/components/sections/sections.module.scss";
import {
  Button, ButtonRow, Checklist, CtaBlock, Eyebrow, Faq, Heading, Page, Section, SectionHead, Split, TextLink,
} from "@/components/ui";
import type { Framework } from "@/resources/frameworks";
import type { PlatformId } from "@/resources/gating";
import { type Service, servicePath } from "@/resources/pillars";
import type { Platform } from "@/resources/platforms";

/**
 * Service pillar page (docs/website-transformation/07 §6.2; prototype: pillar-cloud-security.html).
 * `platforms` and `frameworks` are the ones allowed to be named or linked (live ones in production);
 * `isLinkLive` decides whether a capability's standalone page may be linked.
 * Capabilities without copy are left out, so the page never shows an empty section.
 */
export function PillarTemplate({
  service: p,
  platforms,
  frameworks,
  isLinkLive,
}: {
  service: Service;
  platforms: readonly Platform[];
  frameworks: readonly Framework[];
  isLinkLive: (href: string) => boolean;
}) {
  const path = servicePath(p);
  const contact = `/contact?topic=${p.contactTopic}`;
  const capabilities = p.capabilities.filter((c) => c.body);
  const platformIds = platforms.map((pl) => pl.slug);
  const toolsFor = (tools?: Partial<Record<PlatformId, string[]>>) => platformIds.flatMap((id) => tools?.[id] ?? []);
  const supported = frameworks.filter((f) => p.frameworks.includes(f.slug));
  const deliveredOn = platforms.filter((pl) => p.platforms.includes(pl.slug));

  const jump = [
    { id: "deliverables", label: "What you get" },
    ...capabilities.filter((c) => c.inMenu).map((c) => ({ id: c.id, label: c.title.split(" & ")[0] })),
    ...(p.diagram ? [{ id: "layers", label: p.diagram === "pipeline" ? "Security in delivery" : "Layers" }] : []),
    ...(p.faq.length ? [{ id: "faq", label: "FAQ" }] : []),
  ];

  return (
    <Page>
      <JsonLd data={serviceSchema({ name: p.seo.title, description: p.seo.description, path })} />
      <PageHero
        trail={[
          { label: "Services", href: "/services" },
          { label: p.title, href: path },
        ]}
        title={p.h1}
        lead={p.lead}
        actions={
          <ButtonRow>
            <Button href={contact} arrow>
              Discuss Your Cloud Strategy
            </Button>
          </ButtonRow>
        }
        art={p.slug}
      />
      <JumpLinks items={jump} />

      {/* One dark section per page: a page with a diagram already has it. */}
      <Section tone={p.diagram ? "soft" : "dark"} id="deliverables">
        <SectionHead eyebrow="Problems we solve" title="What gets in the way, and what you get instead." />
        <ProblemPairs problems={p.problems} deliverables={p.deliverables} />
      </Section>

      <Section id="capabilities">
        <CapabilityList
          eyebrow="Capabilities"
          title={`${["Four", "Five", "Six", "Seven", "Eight"][capabilities.length - 4] ?? capabilities.length} capabilities, one practice.`}
          lead={p.line}
          items={capabilities.map((c) => {
            const page = c.page && `/services/${c.page}`;
            return { ...c, tools: toolsFor(c.tools), href: page && isLinkLive(page) ? page : undefined };
          })}
        />
      </Section>

      {p.diagram === "defense-in-depth" && (
        <Section tone="dark" id="layers">
          <div className={sec.darkSplit}>
            <div>
              <Eyebrow>Defense in depth</Eyebrow>
              <Heading as="h2">Data at the center. Controls at every layer around it.</Heading>
              <Checklist
                items={[
                  <>
                    <strong>Identity:</strong> who and what can act, and for how long.
                  </>,
                  <>
                    <strong>Network:</strong> what can reach what.
                  </>,
                  <>
                    <strong>Workload:</strong> hardened images, patched hosts, scanned code.
                  </>,
                  <>
                    <strong>Data:</strong> encrypted, classified, backed up and logged.
                  </>,
                ]}
              />
            </div>
            <DefenseInDepth />
          </div>
        </Section>
      )}

      {p.diagram === "pipeline" && (
        <Section tone="dark" id="layers">
          <SectionHead
            eyebrow="Security in delivery"
            title="Security is part of every stage, not a gate at the end."
            lead="Select a stage to see the controls we build into it."
          />
          <Lifecycle />
          {isLinkLive("/services/devsecops") && (
            <p>
              <TextLink href="/services/devsecops">DevSecOps</TextLink>
            </p>
          )}
        </Section>
      )}

      {deliveredOn.length > 0 && (
        <Section tight id="platforms">
          <Split>
            <SectionHead eyebrow="Where we deliver this" title="On your cloud." />
            <ul className={sec.quick}>
              {deliveredOn.map((pl) => (
                <li key={pl.slug}>
                  <Link href={`/cloud-platforms/${pl.slug}`}>{pl.name}</Link>
                </li>
              ))}
            </ul>
          </Split>
        </Section>
      )}

      {supported.length > 0 && (
        <Section tight id="supports">
          <Split>
            <SectionHead eyebrow="Supports" title="These controls feed your compliance program." />
            <FrameworkQuickLinks frameworks={supported} />
          </Split>
        </Section>
      )}

      {p.faq.length > 0 && (
        <Section id="faq">
          <Split>
            <SectionHead eyebrow="FAQ" title="Common questions." />
            <Faq items={p.faq} schema />
          </Split>
        </Section>
      )}

      <Section>
        <CtaBlock
          title={`Talk through your ${p.title.split(" & ")[0].toLowerCase().replace("devops", "DevOps")} needs.`}
          text="Tell us which clouds you run and what you need to change."
          primary={{ label: "Discuss Your Cloud Strategy", href: contact }}
        />
      </Section>
    </Page>
  );
}
