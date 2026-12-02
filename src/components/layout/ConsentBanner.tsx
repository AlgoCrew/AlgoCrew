"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import s from "./layout.module.scss";

/**
 * Cookie consent and the consent-gated third-party scripts (roadmap T3.08, 07 §10).
 *
 * Nothing from Google Analytics is requested until the visitor accepts.
 * No choice and "decline" behave the same: essential only. The choice is stored in
 * localStorage (itself strictly necessary, so it needs no consent).
 *
 * Which processors run at all is a business decision (V-15, I-04). To drop one, delete
 * its id here and its entry in the privacy policy.
 */
const GA_ID = "G-WPN816FH63";

const KEY = "ac-consent";
const OPEN_EVENT = "ac-consent-open";
type Choice = "granted" | "denied" | "unset" | "loading";

/** Footer control that reopens the banner so a visitor can change their mind. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Cookie settings
    </button>
  );
}

export function ConsentBanner() {
  const [choice, setChoice] = useState<Choice>("loading");
  const [open, setOpen] = useState(false);
  const banner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {
      /* storage blocked: treat as no choice */
    }
    const initial: Choice = saved === "granted" || saved === "denied" ? saved : "unset";
    setChoice(initial);
    setOpen(initial === "unset");
    const reopen = () => {
      setOpen(true);
      requestAnimationFrame(() => banner.current?.focus());
    };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const decide = (next: "granted" | "denied") => {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* choice lasts for this page view only */
    }
    // Scripts that already loaded cannot be unloaded: withdrawing consent takes effect on reload.
    if (choice === "granted" && next === "denied") window.location.reload();
    setChoice(next);
    setOpen(false);
  };

  return (
    <>
      {choice === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`
            window.dataLayer=window.dataLayer||[];
            function gtag(){dataLayer.push(arguments);}
            gtag('js',new Date());
            gtag('config','${GA_ID}');
          `}</Script>
        </>
      )}
      {open && (
        <div ref={banner} className={s.consent} role="region" aria-labelledby="consent-title" tabIndex={-1}>
          <h2 id="consent-title">Cookies</h2>
          <p>
            We would like to use Google Analytics to understand how the site is used. It sets cookies and sends data to
            Google. It does not load unless you accept. See our{" "}
            <Link href="/privacy-policy">privacy policy</Link>.
          </p>
          <div className={s.consentActions}>
            <button type="button" onClick={() => decide("denied")}>
              Essential only
            </button>
            <button type="button" onClick={() => decide("granted")}>
              Accept analytics
            </button>
          </div>
        </div>
      )}
    </>
  );
}
