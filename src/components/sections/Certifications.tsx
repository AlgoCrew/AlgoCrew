import type { CSSProperties } from "react";
import { SiKubernetes } from "react-icons/si";
import { Marks } from "@/components/diagrams/Marks";
import { Heading } from "@/components/ui";
import { type Certification, certificationIssuer } from "@/resources/certifications";
import s from "./certifications.module.scss";

/** One closed wave around a circle. Turned copies of it interlace like the seal on a banknote. */
function wave(radius: number, height: number, waves: number) {
  const points = waves * 16;
  const at = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * 2 * Math.PI;
    const r = radius + height * Math.sin(waves * a);
    return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${at.join("L")}Z`;
}

const TURNS = 8;

function Band({ id, d, waves, className }: { id: string; d: string; waves: number; className: string }) {
  return (
    <g className={className}>
      <path id={id} d={d} pathLength={1} />
      {Array.from({ length: TURNS - 1 }, (_, i) => (
        <use key={i} href={`#${id}`} transform={`rotate(${(((i + 1) * 360) / (waves * TURNS)).toFixed(2)})`} />
      ))}
    </g>
  );
}

/** The Kubernetes mark inside our own engraved ring; not the issuer's badge. */
function Seal({ code, waves }: Certification) {
  return (
    <div className={s.seal} data-ambient="" aria-hidden="true">
      <svg viewBox="-120 -120 240 240">
        <circle className={s.rim} r="117" />
        <Band id={`seal-${code}`} className={s.ring} waves={waves} d={wave(99, 13, waves)} />
      </svg>
      <SiKubernetes className={s.mark} data-mark="plate" />
    </div>
  );
}

/** Certifications as three seals: the ring draws itself once and turns slowly, the mark turns in as a solid object. */
export function Certifications({ items }: { items: readonly Certification[] }) {
  return (
    <div className={s.wrap}>
      <div className={s.row} data-marks="">
        <ul className={s.certs}>
          {items.map((c, i) => (
            <li key={c.code} className={s.cert} data-reveal="" style={{ "--n": i } as CSSProperties}>
              <Seal {...c} />
              <Heading as="h3">
                <b>{c.code}</b> {c.name}
              </Heading>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
        <Marks className={s.scene} minWidth={0} />
      </div>
      <dl className={s.facts} data-reveal="">
        <div>
          <dt>Issued by</dt>
          <dd>{certificationIssuer}</dd>
        </div>
        <div>
          <dt>Exam</dt>
          <dd>Hands-on, in a live cluster</dd>
        </div>
        <div>
          <dt>Supervision</dt>
          <dd>Proctored</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>Current</dd>
        </div>
      </dl>
    </div>
  );
}
