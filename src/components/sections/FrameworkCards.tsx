import Link from "next/link";
import {
  FRAMEWORK_NAMES,
  type Framework,
  liveFrameworks,
} from "@/resources/frameworks";
import { PLATFORM_NAMES, livePlatforms, nameAnchor } from "@/resources/platforms";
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

type Named = { name: string; scope: string; href?: string };

/** Named items as tiles, or as plain rows that do not look like buttons (compact); each tile is an anchor target, and links only when its page is live. */
function NameTiles({ label, items, compact }: { label: string; items: readonly Named[]; compact?: boolean }) {
  return (
    <div className={compact ? `${s.fwList} ${s.fwCompact}` : s.fwList}>
      <p>{label}</p>
      <ul>
        {items.map((f) => {
          const body = (
            <>
              <b>{f.name}</b>
              <span>{f.scope}</span>
            </>
          );
          return (
            <li key={f.name} id={compact ? undefined : nameAnchor(f.name)} data-reveal={compact ? "" : undefined}>
              {f.href ? <Link href={f.href}>{body}</Link> : body}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Every framework we map controls to; a name links only when its page is published. */
export function FrameworkList({ label = "Frameworks we map controls to", compact }: { label?: string; compact?: boolean }) {
  const live = new Set(liveFrameworks().map((f) => f.slug));
  const items = FRAMEWORK_NAMES.map((f) => ({
    name: f.name,
    scope: f.scope,
    href: "slug" in f && live.has(f.slug) ? `/compliance/${f.slug}` : undefined,
  }));
  return <NameTiles label={label} items={items} compact={compact} />;
}

/** Every platform we deliver on; a name links only when its page is published. */
export function PlatformList({ label = "Platforms we work on" }: { label?: string }) {
  const live = new Set(livePlatforms().map((p) => p.slug));
  const items = PLATFORM_NAMES.map((p) => ({
    name: p.name,
    scope: p.scope,
    href: "slug" in p && live.has(p.slug) ? `/cloud-platforms/${p.slug}` : undefined,
  }));
  return <NameTiles label={label} items={items} />;
}
