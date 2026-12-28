import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, canonical, serviceSchema } from "@/components/seo/JsonLd";
import { FrameworkList, PageHero, PracticeRows } from "@/components/sections";
import sec from "@/components/sections/sections.module.scss";
import { Button, ButtonRow, CtaBlock, Page, Section, SectionHead, Split } from "@/components/ui";
import { liveServices, pillars } from "@/resources/pillars";
import { practiceRow } from "@/resources/practice-rows";
import { livePlatforms } from "@/resources/platforms";
import { openGraph } from "@/resources/share";

/**
 * /services: the five practices on one page (docs/website-transformation/07 §6.1, 08 §12 wireframe).
 * Lists live pillars only. Each pillar shows its menu capabilities, linking to a standalone
 * page where one is live, otherwise to the anchor on the pillar page.
 */
const PATH = "/services";
const TITLE = "Cloud Consulting, DevSecOps & Security Services";
const DESCRIPTION =
  "Cloud consulting and engineering, DevOps and DevSecOps, cloud security, compliance and managed cloud services, with security controls built into delivery.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: canonical(PATH) },
  openGraph: openGraph(TITLE, DESCRIPTION, canonical(PATH)),
};

export default function ServicesPage() {
  const live = liveServices();
  const livePillars = pillars().filter((p) => live.includes(p));
  const platforms = livePlatforms();

  return (
    <Page>
      <JsonLd data={serviceSchema({ name: TITLE, description: DESCRIPTION, path: PATH })} />
      <PageHero
        trail={[{ label: "Services", href: PATH }]}
        title="Cloud, DevSecOps, security and compliance services."
        lead="Five practices, one accountable team. Each practice has its own method and its own list of deliverables."
        actions={
          <ButtonRow>
            <Button href="/contact" arrow>
              Discuss Your Cloud Strategy
            </Button>
          </ButtonRow>
        }
      />

      <Section id="practices">
        <SectionHead eyebrow="Practices" title="Find the practice that fits your problem." />
        <PracticeRows
          anchors
          practices={livePillars.map(practiceRow)}
        />
      </Section>

      <Section tone="dark" tight>
          <Split>
            <SectionHead
              eyebrow={platforms.length ? "Platforms and frameworks" : "Frameworks"}
              title={platforms.length ? "Delivered on your cloud, for the frameworks you answer to." : "Mapped to the frameworks you answer to."}
            />
            <div>
              {platforms.length > 0 && (
                <ul className={sec.quick} aria-label="Platforms">
                  {platforms.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/cloud-platforms/${p.slug}`}>{p.name}</Link>
                    </li>
                  ))}
                </ul>
              )}
              <FrameworkList />
            </div>
          </Split>
        </Section>

      <Section>
        <CtaBlock
          title="Not sure where to start?"
          text="Tell us what you run and what needs to change. We will suggest a first step."
          primary={{ label: "Discuss Your Cloud Strategy", href: "/contact" }}
        />
      </Section>
    </Page>
  );
}
