import Link from "next/link";
import {
  FRAMEWORK_NAMES,
  type Framework,
  liveFrameworks,
} from "@/resources/frameworks";
import { Grid } from "@/components/ui";
import s from "./sections.module.scss";

/** Cards for the frameworks passed in. Callers pass live frameworks only; nothing renders for an empty list. */
export function FrameworkCards({
  frameworks,
}: {
  frameworks: readonly Framework[];
}) {
  if (!frameworks.length) return null;
  return (
    <Grid cols="fit">
      {frameworks.map((f) => (
        <Link
          key={f.slug}
          className={s.fw}
          href={`/compliance/${f.slug}`}
          data-reveal=""
        >
          <span>{f.region}</span>
          <strong>{f.name}</strong>
          <p>{f.cardLine}</p>
        </Link>
      ))}
    </Grid>
  );
}

/** Large chip links to framework pages, used in heroes. */
export function FrameworkQuickLinks({
  frameworks,
}: {
  frameworks: readonly Framework[];
}) {
  if (!frameworks.length) return null;
  return (
    <ul className={s.quick} aria-label="Frameworks">
      {frameworks.map((f) => (
        <li key={f.slug}>
          <Link href={`/compliance/${f.slug}`}>{f.name}</Link>
        </li>
      ))}
    </ul>
  );
}

/** Every framework we map controls to; a name links only when its page is published. */
export function FrameworkList({
  label = "Frameworks we map controls to",
  compact,
}: {
  label?: string;
  /** Names only, as small chips: for tight columns. */
  compact?: boolean;
}) {
  const live = new Set(liveFrameworks().map((f) => f.slug));
  return (
    <div className={compact ? `${s.fwList} ${s.fwCompact}` : s.fwList}>
      <p>{label}</p>
      <ul>
        {FRAMEWORK_NAMES.map((f) => {
          const body = (
            <>
              <b>{f.name}</b>
              {!compact && <span>{f.scope}</span>}
            </>
          );
          const slug = "slug" in f ? f.slug : undefined;
          return (
            <li key={f.name}>
              {slug && live.has(slug) ? (
                <Link href={`/compliance/${slug}`}>{body}</Link>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
