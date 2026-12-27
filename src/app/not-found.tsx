import Link from "next/link";
import sec from "@/components/sections/sections.module.scss";
import { Button, ButtonRow, Eyebrow, Heading, Lead, Page, Section } from "@/components/ui";

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/compliance", label: "Compliance" },
  { href: "/blog", label: "Insights" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function NotFound() {
  return (
    <Page>
      <Section tone="soft">
        <Eyebrow>Error 404</Eyebrow>
        <Heading as="h1">Page not found.</Heading>
        <Lead>This address has moved or never existed. These pages may have what you were looking for.</Lead>
        <ul className={sec.quick}>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <ButtonRow>
          <Button href="/" arrow>
            Back to home
          </Button>
        </ButtonRow>
      </Section>
    </Page>
  );
}
