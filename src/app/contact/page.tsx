import type { Metadata } from "next";
import Link from "next/link";
import { canonical } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/sections";
import { ContactForm } from "@/components/sections/ContactForm";
import sec from "@/components/sections/sections.module.scss";
import { Button, Eyebrow, Page, Section, TextLink } from "@/components/ui";
import { site } from "@/resources/site";
import { openGraph } from "@/resources/share";

/**
 * /contact (docs/website-transformation/07 §6.12; prototype: contact.html).
 * One form for every enquiry. Direct contact details, booking link and any response-time
 * promise appear only once verified in site.ts (V-10).
 */
const PATH = "/contact";
const TITLE = "Contact | Discuss Your Cloud Strategy";
const DESCRIPTION =
  "Tell us which clouds you run, what you need to secure and which frameworks apply. One form for cloud, DevSecOps, security and compliance enquiries.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: canonical(PATH) },
  openGraph: openGraph(TITLE, DESCRIPTION, canonical(PATH)),
};

export default function ContactPage() {
  const direct = site.email || site.phone;
  return (
    <Page>
      <PageHero
        trail={[{ label: "Contact", href: PATH }]}
        title="Discuss your cloud strategy."
        lead="Tell us what you run and what needs to change. The more specific you are, the more useful our first reply will be."
        actions={site.bookingUrl && <TextLink href={site.bookingUrl}>Or book a 30-minute call</TextLink>}
      />
      <Section tight>
        <div className={sec.contactSplit}>
          <ContactForm />
          <aside aria-label="About contacting us">
            <div className={sec.asideBlock}>
              <Eyebrow>What happens next</Eyebrow>
              <ol className={sec.next}>
                <li>
                  <strong>We read it.</strong>Your message goes to the practice that matches your topic.
                </li>
                <li>
                  <strong>We reply by email.</strong>With questions, or a time to talk.
                </li>
                <li>
                  <strong>We agree a scope.</strong>Before any work starts.
                </li>
              </ol>
              {site.responseTime && <p className={sec.replyNote}>{site.responseTime}</p>}
            </div>
            {(direct || site.bookingUrl) && (
              <div className={sec.reach}>
                <Eyebrow>Other ways to reach us</Eyebrow>
                {site.bookingUrl && (
                  <Button href={site.bookingUrl} variant="outline" arrow>
                    Book a 30-minute call
                  </Button>
                )}
                <dl>
                  {site.email && (
                    <div>
                      <dt>Email</dt>
                      <dd>
                        <a href={`mailto:${site.email}`}>{site.email}</a>
                      </dd>
                    </div>
                  )}
                  {site.phone && (
                    <div>
                      <dt>Phone</dt>
                      <dd>
                        <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>{site.phone}</a>
                      </dd>
                    </div>
                  )}
                  {site.city && (
                    <div>
                      <dt>Office</dt>
                      <dd>{site.city}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
            <p className={sec.asideNote}>
              Looking for a job? See <Link href="/careers">Careers</Link>.
            </p>
          </aside>
        </div>
      </Section>
    </Page>
  );
}
