"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./World.module.css";

/**
 * The 3D street behind the page. It is decoration: every word and link lives
 * in the HTML above it, so the site reads the same without it.
 */
export function World() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let end: (() => void) | undefined;
    let gone = false;
    void import("@/street/world").then(async ({ buildWorld }) => {
      const read = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      const font = { body: read("--font-host"), sign: read("--font-lalezar") };
      await document.fonts.load(`100px ${font.sign}`).catch(() => []);
      if (!gone && canvas.current) end = buildWorld(canvas.current, font, () => setReady(true));
    });
    return () => {
      gone = true;
      end?.();
    };
  }, []);

  return (
    <div className={styles.world} aria-hidden="true">
      <canvas ref={canvas} data-ready={ready || undefined} />
    </div>
  );
}
