import type { CSSProperties, ReactNode } from "react";
import { Tilt } from "@/components/ui/Tilt";
import s from "./practicePanel.module.scss";

/**
 * One panel per practice: a sample of the document the client is handed
 * (docs/superpowers/specs/2026-12-27-practice-panels-design.md). Decorative: the copy beside it says the same.
 * Everything here is invented sample content, so every panel says "Sample" and none carries client names or results.
 */

/** Arrival order inside a panel; practicePanel.module.scss turns it into a delay. */
const n = (i: number) => ({ "--n": i }) as CSSProperties;

const Check = () => (
  <svg className={s.check} viewBox="0 0 16 16">
    <path d="M3.5 8.5l3 3 6-7" />
  </svg>
);

const ICONS = {
  identity: "M8 8a2.6 2.6 0 1 0 0-5.2A2.6 2.6 0 0 0 8 8zM3 13.5c.6-2.3 2.6-3.5 5-3.5s4.4 1.2 5 3.5",
  guardrails: "M8 2l5 1.8v3.7c0 3-2 5.3-5 6.5-3-1.2-5-3.5-5-6.5V3.8z",
  network: "M8 5.5V8M8 8H3.5v2.5M8 8h4.5v2.5M6 2.5h4v3H6zM2 10.5h3v3H2zM11 10.5h3v3h-3z",
  production: "M2.5 3h11v4h-11zM2.5 9h11v4h-11zM5 5h.01M5 11h.01",
  staging: "M8 2l5.5 3L8 8 2.5 5zM2.5 8L8 11l5.5-3M2.5 11L8 14l5.5-3",
  shared: "M2.5 4h11v3h-11zM3.5 7v6h9V7M6.5 9.5h3",
};
const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg className={s.icon} viewBox="0 0 16 16">
    <path d={ICONS[name]} />
  </svg>
);

/** Lines between two rows of boxes; x positions are percentages of the panel width. */
function Links({ from, to, i }: { from: number[]; to: number[]; i: number }) {
  return (
    <svg className={s.links} style={n(i)} data-up={from.length > 1 || undefined} viewBox="0 0 100 20" preserveAspectRatio="none">
      {from.map((x) => (
        <path key={`f${x}`} d={`M${x} 0V10H50`} />
      ))}
      {to.map((x) => (
        <path key={`t${x}`} d={`M50 10H${x}V20`} />
      ))}
    </svg>
  );
}

function LandingZone() {
  const box = (icon: keyof typeof ICONS, title: string, text: string, i: number, hub = false) => (
    <div className={hub ? s.hub : s.box} style={n(i)}>
      <Icon name={icon} />
      <b>{title}</b>
      <span>{text}</span>
    </div>
  );
  return (
    <div className={s.zone}>
      <div className={s.two}>
        {box("identity", "Identity", "Single sign-on, roles", 2)}
        {box("guardrails", "Guardrails", "Policy as code", 2)}
      </div>
      <Links from={[25, 75]} to={[50]} i={1} />
      {box("network", "Network hub", "Firewall, DNS, private links", 0, true)}
      <Links from={[50]} to={[16.5, 50, 83.5]} i={3} />
      <div className={s.three}>
        {box("production", "Production", "Workloads, backups", 4)}
        {box("staging", "Staging", "Workloads, test data", 5)}
        {box("shared", "Shared", "Logs, keys", 6)}
      </div>
    </div>
  );
}

const CHECKS = [
  ["Secret scan", "Code", 1],
  ["SBOM recorded", "Build", 3],
  ["Image signature", "Build", 4],
  ["Policy check", "Test", 6],
] as const;
/** Stages and checks share one count, so each check passes right after its stage starts. */
const STAGES = [["Code", 0], ["Build", 2], ["Test", 5], ["Deploy", 7]] as const;

function PipelineRun() {
  return (
    <>
      <ol className={s.stages}>
        {STAGES.map(([stage, i]) => (
          <li key={stage} data-open={stage === "Deploy" || undefined} style={n(i)}>
            <i>{stage !== "Deploy" && <Check />}</i>
            {stage}
          </li>
        ))}
      </ol>
      <ul className={s.rows}>
        {CHECKS.map(([check, stage, i]) => (
          <li key={check}>
            <b>{check}</b>
            <span>{stage}</span>
            <em data-ok="" style={n(i)}>
              <Check /> Passed
            </em>
          </li>
        ))}
        <li>
          <b>Production approval</b>
          <span>Deploy</span>
          <em data-open="" style={n(8)}>Waiting</em>
        </li>
      </ul>
    </>
  );
}

const FINDINGS = [
  ["Storage bucket open to the internet", "Platform team", "High", "2 days"],
  ["Admin role nobody uses", "Identity team", "High", "3 days"],
  ["Outdated base image", "Application team", "Medium", "14 days"],
  ["Logs kept for too short a time", "Platform team", "Low", "30 days"],
] as const;

function FindingsRegister() {
  return (
    <ul className={`${s.rows} ${s.findings}`}>
      <li className={s.head}>
        <span>Finding and owner</span>
        <span>Severity</span>
        <span>Due in</span>
      </li>
      {FINDINGS.map(([title, owner, level, due], i) => (
        <li key={title} style={n(i)}>
          <div>
            <b>{title}</b>
            <span>{owner}</span>
          </div>
          <em data-level={level}>{level}</em>
          <span>{due}</span>
        </li>
      ))}
    </ul>
  );
}

const FRAMEWORKS = ["SOC 2", "ISO 27001", "HIPAA"];
/** Which of FRAMEWORKS each control supports, and the record it leaves. */
const CONTROLS = [
  ["Access control", "Access review", [1, 1, 1]],
  ["Audit logging", "Log export", [1, 1, 1]],
  ["Encryption", "Key inventory", [1, 1, 1]],
  ["Change approval", "Approval record", [1, 1, 0]],
  ["Restore testing", "Restore record", [1, 1, 1]],
] as const;

function ControlMap() {
  return (
    <ul className={`${s.rows} ${s.controls}`}>
      <li className={s.head}>
        <span>Control and evidence</span>
        {FRAMEWORKS.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </li>
      {CONTROLS.map(([control, evidence, map], i) => (
        <li key={control}>
          <div>
            <b>{control}</b>
            <span>{evidence}</span>
          </div>
          {map.map((on, j) => (
            <i key={FRAMEWORKS[j]} data-on={on || undefined} style={n(j * CONTROLS.length + i)}>
              {on ? <Check /> : null}
            </i>
          ))}
        </li>
      ))}
    </ul>
  );
}

const REPORT = [
  ["Incidents", "Queue backlog cleared", "Add an early alert", "Operations"],
  ["Changes", "Database patch applied", "Update the runbook", "Platform team"],
  ["Cost", "Idle test servers found", "Schedule nightly shutdown", "Platform team"],
  ["Posture", "Two findings still open", "Review next week", "Security team"],
] as const;

function OperationsReport() {
  return (
    <div className={s.report}>
      {REPORT.map(([area, what, action, owner], i) => (
        <div key={area} style={n(i)}>
          <small>{area}</small>
          <b>{what}</b>
          <span>Next: {action}</span>
          <span>{owner}</span>
        </div>
      ))}
    </div>
  );
}

const PANELS: Record<string, { name: string; body: ReactNode }> = {
  "cloud-consulting": { name: "Landing zone", body: <LandingZone /> },
  devops: { name: "Pipeline run", body: <PipelineRun /> },
  "cloud-security": { name: "Findings register", body: <FindingsRegister /> },
  compliance: { name: "Control map", body: <ControlMap /> },
  "managed-cloud-services": { name: "Operations report", body: <OperationsReport /> },
};

/** `no` is the practice's number, shown while its document waits in the stack. */
export function PracticePanel({ slug, no }: { slug: string; no?: number }) {
  const { name, body } = PANELS[slug] ?? PANELS["cloud-consulting"];
  return (
    <div className={s.stage} aria-hidden="true">
      <Tilt className={s.tilt}>
        <div className={s.card}>
          <div className={s.title}>
            <b>{name}</b>
            <span>Sample</span>
            {no && <i>{String(no).padStart(2, "0")}</i>}
          </div>
          <div className={s.body} data-reveal="">{body}</div>
        </div>
      </Tilt>
    </div>
  );
}
