"use client";
import { useState } from "react";
import styles from "../blog.module.scss";

/** Copies the article URL and says so; falls back to the share sheet where clipboard access is blocked. */
export function ShareButton() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch {
      if (navigator.share) {
        await navigator.share({ url, title: document.title }).catch(() => undefined);
        setState("idle");
        return;
      }
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2500);
  };
  return (
    <>
      <button type="button" className={styles.shareBtn} onClick={copy}>
        {state === "copied" ? "Link copied" : state === "failed" ? "Copy failed, use the address bar" : "Copy link"}
      </button>
      <span className={styles.srOnly} aria-live="polite">
        {state === "copied" ? "Link copied to clipboard" : ""}
      </span>
    </>
  );
}
