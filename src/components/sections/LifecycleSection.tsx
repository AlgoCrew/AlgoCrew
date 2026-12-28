import { Lifecycle } from "@/components/diagrams/Lifecycle";
import { Button, ButtonRow, Section, SectionHead, TextLink } from "@/components/ui";
import { isServiceHrefLive } from "@/resources/pillars";
import { site } from "@/resources/site";

/** The DevSecOps stages with their next step: a call, or the full service page. */
export function LifecycleSection({ id, eyebrow }: { id: string; eyebrow: string }) {
  return (
    <Section tone="dark" id={id}>
      <SectionHead
        eyebrow={eyebrow}
        title="Security is part of every stage, not a gate at the end."
        lead="Pick a stage to see what can go wrong, and what we check."
      />
      <Lifecycle />
      <ButtonRow>
        <Button href={site.bookingUrl ?? "/contact"}>{site.bookingUrl ? "Book a 30-minute call" : "Talk to us"}</Button>
        {isServiceHrefLive("/services/devsecops") && <TextLink href="/services/devsecops">See how we do DevSecOps</TextLink>}
      </ButtonRow>
    </Section>
  );
}
