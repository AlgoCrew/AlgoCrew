import type { Metadata } from "next";
import { canonical } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/sections";
import { Page, Section as PageSection } from "@/components/ui";
import styles from "./legal.module.scss";
import { openGraph } from "@/resources/share";

const TITLE = "Privacy Policy";
const DESCRIPTION = "How AlgoCrew collects, uses, and protects your personal data.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: canonical("/privacy-policy") },
  openGraph: openGraph(TITLE, DESCRIPTION, canonical("/privacy-policy")),
};

export default function PrivacyPolicyPage() {
  return (
    <Page>
      <PageHero
        trail={[{ label: "Privacy Policy", href: "/privacy-policy" }]}
        title="Privacy Policy"
        lead="Last updated: December 2026 · AlgoCrew Inc."
      />
      <PageSection tight>
        <div>
          <Section title="1. Who We Are">
            AlgoCrew Inc. (&ldquo;AlgoCrew&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a cloud engineering, DevSecOps, security and compliance consultancy. Our website is algocrew.io. For privacy enquiries contact us at <a href="mailto:query@algocrew.io">query@algocrew.io</a>.
          </Section>

          <Section title="2. Information We Collect">
            <p>We collect information you provide directly:</p>
            <ul>
              <li><strong>Contact forms</strong>, name, work email, company, topic, the clouds you use (optional), and your message.</li>
              <li><strong>Calendar bookings</strong>, name, email, and any details you add when booking a call via Cal.com.</li>
              <li><strong>Email correspondence</strong>, any information included in emails you send to us.</li>
            </ul>
            <p>We also collect information automatically when you visit our site:</p>
            <ul>
              <li><strong>Log data</strong>, such as IP address, browser type and the pages requested. We also use the IP address to limit repeated contact form submissions.</li>
              <li><strong>Analytics</strong>, via Google Analytics, only if you accept analytics in the cookie banner. It sets cookies and sends usage data to Google.</li>
            </ul>
          </Section>

          <Section title="3. How We Use Your Information">
            <ul>
              <li>To respond to enquiries and provide the services you requested.</li>
              <li>To schedule and conduct calls or meetings.</li>
              <li>To send project updates, invoices, and contractual documents.</li>
              <li>To improve our website and services.</li>
              <li>To comply with legal obligations.</li>
            </ul>
            <p>We do <strong>not</strong> sell, rent, or share your data with third parties for marketing.</p>
          </Section>

          <Section title="4. Legal Basis for Processing (GDPR)">
            <p>If you are in the EEA or UK, we process your data under these lawful bases:</p>
            <ul>
              <li><strong>Contract</strong>, to fulfil our obligations to you as a client.</li>
              <li><strong>Legitimate interest</strong>, to respond to enquiries and improve our services.</li>
              <li><strong>Consent</strong>, where you have explicitly opted in (e.g. analytics cookies).</li>
            </ul>
          </Section>

          <Section title="5. Data Retention">
            We retain contact and project data for 5 years after the end of a client relationship, or as long as required by law. Google Analytics data is kept by Google for the retention period set in our Analytics account.
          </Section>

          <Section title="6. Third-Party Services">
            <p>We use the following sub-processors:</p>
            <ul>
              <li><strong>Vercel</strong>, website hosting</li>
              <li><strong>EmailJS</strong>, delivery of contact form messages to our inbox</li>
              <li><strong>Cal.com</strong>, meeting scheduling</li>
              <li><strong>Google Analytics</strong>, website analytics, only with your consent</li>
              <li><strong>Slack</strong>, internal communication</li>
            </ul>
            <p>Each handles data under its own privacy policy and terms. Some of them may process data outside your country.</p>
          </Section>

          <Section title="7. Your Rights">
            <p>You have the right to:</p>
            <ul>
              <li>Access the personal data we hold about you.</li>
              <li>Correct inaccurate data.</li>
              <li>Request deletion (&ldquo;right to be forgotten&rdquo;).</li>
              <li>Restrict or object to processing.</li>
              <li>Data portability.</li>
              <li>Withdraw consent at any time (where consent is the basis).</li>
            </ul>
            <p>To exercise any of these rights, email <a href="mailto:query@algocrew.io">query@algocrew.io</a>. We will respond within 30 days.</p>
          </Section>

          <Section title="8. Cookies">
            <p>We use no advertising cookies. Analytics cookies are off until you choose &ldquo;Accept analytics&rdquo; in the cookie banner.</p>
            <ul>
              <li><strong>Your cookie choice</strong> is saved in your browser&apos;s local storage so we do not ask on every visit.</li>
              <li><strong>Google Analytics cookies</strong> (names starting with <code>_ga</code>) are set only if you accept.</li>
            </ul>
            <p>You can change your mind at any time with &ldquo;Cookie settings&rdquo; in the footer. The site works the same either way.</p>
          </Section>

          <Section title="9. Security">
            We use industry-standard security measures including TLS encryption, access controls, and secure cloud infrastructure. No method of transmission over the internet is 100% secure; we cannot guarantee absolute security.
          </Section>

          <Section title="10. Changes to This Policy">
            We may update this policy from time to time. Material changes will be communicated by updating the &ldquo;Last updated&rdquo; date at the top of this page. Continued use of our site after changes constitutes acceptance of the updated policy.
          </Section>

          <Section title="11. Contact">
            For privacy-related questions: <a href="mailto:query@algocrew.io">query@algocrew.io</a>
          </Section>

          {/* TechBehemoths checks this link to confirm we own the site. It must stay a visible follow link. */}
          <p className={styles.sectionBody}>
            <a href="https://techbehemoths.com/company/algocrew" target="_blank" rel="noopener" data-techbehemoths-verification="">Verified on TechBehemoths</a>
          </p>
        </div>
      </PageSection>
    </Page>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}
