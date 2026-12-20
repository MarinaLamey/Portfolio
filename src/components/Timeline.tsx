import type { CSSProperties } from "react";
import { education, experience } from "@/content/profile";
import styles from "./Timeline.module.css";

const FIRST = 2020;
const LAST = 2026;
const years = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);
const span = years.length * 12;

/** Position of an ISO month on the axis, in percent. */
const at = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return (((y - FIRST) * 12 + m - 1) / span) * 100;
};

/** The same facts as the list below, drawn to scale. Hidden from screen readers, which get the list. */
export function Timeline() {
  const bars = [...experience].reverse().map((role) => {
    const from = at(role.start);
    const to = role.end ? at(role.end) : 100;
    return { label: role.org, from, width: Math.max(to - from, 0.8), now: !role.end };
  });
  const studies = education.map((e) => ({ label: e.title, from: at(`${e.year}-01`), width: 100 / years.length }));

  return (
    <div className={styles.timeline} aria-hidden="true">
      <div className={styles.years}>
        {years.map((y) => (
          <span key={y}>{y}</span>
        ))}
      </div>
      {bars.map((b) => (
        <Bar key={b.label} {...b} />
      ))}
      <div className={styles.studies}>
        {studies.map((s) => (
          <Bar key={s.label} {...s} study />
        ))}
      </div>
    </div>
  );
}

function Bar({ label, from, width, now, study }: { label: string; from: number; width: number; now?: boolean; study?: boolean }) {
  // Near the right edge the label is written before the bar instead of on it.
  const before = from > 60;
  return (
    <div className={styles.row} data-study={study || undefined}>
      <span
        className={styles.bar}
        data-now={now || undefined}
        style={{ "--from": `${from}%`, "--width": `${width}%` } as CSSProperties}
      />
      <span className={styles.label} style={(before ? { right: `${100 - from}%` } : { left: `${from}%` }) as CSSProperties}>
        {label}
      </span>
    </div>
  );
}
