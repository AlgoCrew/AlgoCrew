"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./lifecycle.module.scss";

/**
 * DevSecOps lifecycle (docs/superpowers/specs/2026-12-28-devsecops-stages-design.md).
 *
 * Two views of the same seven stages, each in plain words first (what can go wrong, what you get) and then
 * the checks for a technical reader:
 * - Stages: one row per stage that opens on tap (native <details>), the first one open. The server HTML,
 *   the view without JavaScript, and the view below 1024px.
 * - Tabs (1024px and wider, after hydration): the stages left to right and the chosen one on a white sheet.
 *   Nothing moves by itself. All panels share one cell, so the sheet keeps its height.
 * Only one view is displayed at a time (CSS), so assistive technology sees one.
 */
type Stage = {
  name: string;
  risk: string;
  result: string;
  icon: ReactNode;
  controls: string[];
};

const LIFECYCLE: Stage[] = [
  {
    name: "Plan",
    risk: "Security comes up after the design is fixed, when changes cost the most.",
    result: "Risks are agreed before work starts.",
    icon: (
      <path d="M9 3.5h6v3H9zM7.5 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1.5M9 12h6M9 16h4" />
    ),
    controls: [
      "Threat modeling for new services",
      "Security and compliance requirements in the backlog",
      "Framework controls mapped to the design",
      "Environments and access defined up front",
    ],
  },
  {
    name: "Develop",
    risk: "A password or key slips into the code.",
    result: "Caught before the code is shared.",
    icon: <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
    controls: [
      "Secret scanning before commit",
      "Static analysis on every pull request",
      "Protected branches and required reviews",
      "Signed commits where the platform supports it",
    ],
  },
  {
    name: "Build",
    risk: "A library you rely on has a known security hole.",
    result: "Found before release, and traceable afterwards.",
    icon: (
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12 4 7.5" />
    ),
    controls: [
      "Dependency and license scanning",
      "Software bill of materials generated per build",
      "Container image scanning",
      "Signed, traceable build artifacts",
    ],
  },
  {
    name: "Test",
    risk: "One wrong setting leaves private data open to the internet.",
    result: "Stopped by an automatic check.",
    icon: (
      <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3M7.5 15h9" />
    ),
    controls: [
      "Infrastructure-as-code scanning",
      "Policy-as-code checks against your guardrails",
      "Dynamic testing of running services",
      "Results recorded as release evidence",
    ],
  },
  {
    name: "Deploy",
    risk: "A bad version goes live and nobody can undo it.",
    result: "Only approved versions go live, with a way back.",
    icon: (
      <path d="M12 15V4M7 9l5-5 5 5M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4" />
    ),
    controls: [
      "Least-privilege, short-lived deployment identities",
      "Only signed artifacts admitted",
      "Approvals captured with the change",
      "Tested rollback path",
    ],
  },
  {
    name: "Operate",
    risk: "Old access and missed updates pile up.",
    result: "Access expires and systems stay patched.",
    icon: (
      <path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
    ),
    controls: [
      "Secrets held in a managed vault",
      "Patching and posture management",
      "Backups restored on a schedule, not just taken",
      "Access reviewed and expired",
    ],
  },
  {
    name: "Monitor",
    risk: "An alert fires and nobody acts on it.",
    result: "Every alert has an owner and written steps.",
    icon: <path d="M3 12h4l2.5-6 5 12 2.5-6h4" />,
    controls: [
      "Centralized, tamper-resistant logs",
      "Native threat detection, tuned and routed",
      "Alerts tied to an owner and a runbook",
      "Evidence retained for your assessor",
    ],
  },
];
const LAST = LIFECYCLE.length - 1;

const Icon = ({ stage }: { stage: Stage }) => (
  <svg className={s.icon} viewBox="0 0 24 24" aria-hidden="true">
    {stage.icon}
  </svg>
);

const StageText = ({ stage }: { stage: Stage }) => (
  <>
    <div>
      <p className={s.label}>What can go wrong</p>
      <p className={s.risk}>{stage.risk}</p>
      <p className={s.label}>What you get</p>
      <p className={s.result}>{stage.result}</p>
    </div>
    <div>
      <p className={s.label}>What we check</p>
      <ul className={s.checks}>
        {stage.controls.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </div>
  </>
);

function Stages() {
  return (
    <ol className={s.stages}>
      {LIFECYCLE.map((stage, i) => (
        <li key={stage.name}>
          {/* Not one-at-a-time: closing the stage above would move the one just tapped off the screen. */}
          <details open={i === 0}>
            <summary>
              <Icon stage={stage} />
              <h3>{stage.name}</h3>
              <svg className={s.chevron} viewBox="0 0 16 16" aria-hidden="true">
                <path d="m3.5 6 4.5 4.5L12.5 6" />
              </svg>
            </summary>
            <div className={s.stageBody}>
              <StageText stage={stage} />
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

export function Lifecycle() {
  const [hydrated, setHydrated] = useState(false);
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => setHydrated(true), []);

  if (!hydrated) return <Stages />;

  const onKey = (e: KeyboardEvent) => {
    const next = {
      ArrowRight: selected === LAST ? 0 : selected + 1,
      ArrowLeft: selected === 0 ? LAST : selected - 1,
      Home: 0,
      End: LAST,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <div className={s.mobileOnly}>
        <Stages />
      </div>

      <div className={s.wide}>
        <div className={s.tabs} role="tablist" aria-label="Delivery stages" onKeyDown={onKey}>
          {LIFECYCLE.map((stage, i) => (
            <button
              key={stage.name}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`life-tab-${i}`}
              type="button"
              role="tab"
              className={s.tab}
              aria-selected={i === selected}
              aria-controls={`life-panel-${i}`}
              tabIndex={i === selected ? 0 : -1}
              onClick={() => setSelected(i)}
            >
              <Icon stage={stage} />
              {stage.name}
            </button>
          ))}
        </div>
        <div className={s.sheet}>
          {LIFECYCLE.map((stage, i) => (
            <div
              key={stage.name}
              className={s.panel}
              id={`life-panel-${i}`}
              role="tabpanel"
              aria-labelledby={`life-tab-${i}`}
              tabIndex={i === selected ? 0 : -1}
              data-open={i === selected || undefined}
            >
              <StageText stage={stage} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
