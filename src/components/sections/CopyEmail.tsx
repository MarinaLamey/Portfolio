"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Contact.module.css";

/**
 * Copies the email address, for people whose mail client doesn't open from a
 * mailto link (webmail, most work laptops). Confirms visibly and to screen readers.
 */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2400);
  }

  const label = state === "copied" ? "Copied" : state === "failed" ? "Select it instead" : "Copy";

  return (
    <>
      <button type="button" className={styles.copy} onClick={copy} data-state={state} aria-label={`Copy ${email}`}>
        <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
          {state === "copied" ? (
            <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
              <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" />
              <path d="M10.5 3.5v-.4A1.6 1.6 0 0 0 8.9 1.5H3.1A1.6 1.6 0 0 0 1.5 3.1v5.8a1.6 1.6 0 0 0 1.6 1.6h.4" />
            </g>
          )}
        </svg>
        <span aria-hidden="true">{label}</span>
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {state === "copied" ? "Email address copied." : state === "failed" ? "Couldn't copy. Select the address and copy it instead." : ""}
      </span>
    </>
  );
}
