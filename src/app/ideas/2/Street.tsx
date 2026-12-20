"use client";

import { useEffect, useRef, useState } from "react";
import { caseStudies, person } from "@/content/profile";
import styles from "./street.module.css";

const stops = caseStudies.map((s) => ({ name: s.name, text: s.summary, link: s.links[0] }));

/** A walk down a small Cairo street from sunset to night. Every project is a building. */
export function Street() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stop, setStop] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let end: (() => void) | undefined;
    let gone = false;
    void import("./world").then(async ({ buildWorld }) => {
      const font = getComputedStyle(document.documentElement).getPropertyValue("--font-host").trim();
      await document.fonts.load(`700 100px ${font}`).catch(() => []);
      if (gone || !canvas.current || !section.current) return;
      end = buildWorld(canvas.current, section.current, font, setStop, () => setReady(true));
    });
    return () => {
      gone = true;
      end?.();
    };
  }, []);

  return (
    <section ref={section} className={styles.scroll} aria-label="A street with three projects">
      <div className={styles.stage}>
        <canvas ref={canvas} className={styles.canvas} data-ready={ready || undefined} aria-hidden="true" />
        <div className={styles.shade} data-on={(stop > 0 && stop < 4) || undefined} />

        <header className={styles.intro} data-on={stop === 0 || undefined}>
          <h1>{person.shortName}</h1>
          <p>{person.title}. Come and see what I&rsquo;ve built.</p>
        </header>

        {stops.map((s, i) => (
          <article key={s.name} className={styles.card} data-on={stop === i + 1 || undefined}>
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <a href={s.link.href} target="_blank" rel="noopener noreferrer">
              {s.link.label}
            </a>
          </article>
        ))}

        <footer className={styles.end} data-on={stop === 4 || undefined}>
          <h2>Let&rsquo;s build the next one.</h2>
          <a href={`mailto:${person.email}`}>{person.email}</a>
        </footer>
      </div>
    </section>
  );
}
