"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Universe.module.css";

/**
 * The universe behind the page. It is decoration: every word and link lives
 * in the HTML above it, so the site reads the same without it.
 */
export function Universe() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let end: (() => void) | undefined;
    let gone = false;
    void import("@/space/universe").then(async ({ buildUniverse }) => {
      const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim();
      await document.fonts.load(`400 88px ${mono}`).catch(() => []);
      if (!gone && canvas.current) end = buildUniverse(canvas.current, mono, () => setReady(true));
    });
    return () => {
      gone = true;
      end?.();
    };
  }, []);

  return (
    <div className={styles.universe} aria-hidden="true">
      <canvas ref={canvas} data-ready={ready || undefined} />
    </div>
  );
}
