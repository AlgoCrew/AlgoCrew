import Image from "next/image";
import type { CSSProperties } from "react";
import { Heading, Lead, SectionHead } from "@/components/ui";
import type { CertificationGroup } from "@/resources/certifications";
import s from "./certifications.module.scss";

/**
 * One column per provider: logo, name, and a ruled list. The rule draws across, then the rows follow it down.
 * The logos (owner's request, 2026-12-28) say what the exams are about; never write "partner" beside them.
 */
export function Certifications({ groups }: { groups: readonly CertificationGroup[] }) {
  return (
    <>
      <div className={s.intro}>
        <SectionHead eyebrow="Certified engineering" title={"Certified on Kubernetes, AWS and\u00a0Azure."} />
        <Lead>Held on our team. The Kubernetes exams are solved at the command line, in a live cluster.</Lead>
      </div>
      <ul className={s.groups}>
        {groups.map(({ provider, logo, items }, g) => (
          <li key={provider} className={s.group} data-reveal="" style={{ "--g": g } as CSSProperties}>
            <div className={s.head}>
              <Image src={`/images/technologies/${logo}.svg`} alt="" width={48} height={48} />
              <Heading as="h3">{provider}</Heading>
            </div>
            <ul className={s.items}>
              {items.map((c, i) => (
                <li key={c.name} style={{ "--i": i } as CSSProperties}>
                  <span>{c.name}</span>
                  <span className={s.level}>{c.level}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}
