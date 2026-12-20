"use client";

import { useEffect, useRef, useState } from "react";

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
      <button type="button" className="btn" onClick={copy} data-state={state} aria-label={`Copy ${email}`}>
        <span aria-hidden="true">{label}</span>
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {state === "copied" ? "Email address copied." : state === "failed" ? "Couldn't copy. Select the address and copy it instead." : ""}
      </span>
    </>
  );
}
