import { about, kpis, type Kpi, type KpiViz } from "@/content/profile";
import { ScrollFill } from "./ScrollFill";
import { KpiMotion } from "./KpiMotion";
import styles from "./About.module.css";

export function About() {
  return (
    <section id="about" className={`sheet ${styles.about}`} aria-labelledby="about-title">
      <div className="container">
        <h2 id="about-title" className="visually-hidden">
          About me
        </h2>
        <ScrollFill text={about.pull} className={styles.pull} />

        <div className={styles.kpiHead}>
          <h3 className={styles.eyebrow}>By the numbers</h3>
          <span className={styles.rule} aria-hidden="true" />
        </div>

        <KpiMotion className={styles.kpis}>
          {kpis.map((k) => (
            <KpiTile key={k.id} kpi={k} />
          ))}
        </KpiMotion>
      </div>
    </section>
  );
}

function KpiTile({ kpi }: { kpi: Kpi }) {
  return (
    <li className={styles.tile} data-kpi data-kind={kpi.viz.kind}>
      <div className={styles.text}>
        <p className={styles.value}>
          {kpi.prefix ? <span className={styles.affix}>{kpi.prefix}</span> : null}
          <span data-count={kpi.value}>{kpi.value}</span>
          {kpi.suffix ? <span className={styles.affix}>{kpi.suffix}</span> : null}
        </p>
        <p className={styles.label}>{kpi.label}</p>
        {kpi.how ? <p className={styles.how}>{kpi.how}</p> : null}
      </div>
      <div className={styles.viz} aria-hidden="true">
        <Viz viz={kpi.viz} />
      </div>
    </li>
  );
}

function Viz({ viz }: { viz: KpiViz }) {
  switch (viz.kind) {
    case "dots":
      return (
        <span className={styles.dots}>
          {Array.from({ length: viz.count }, (_, i) => (
            <i key={i} data-dot />
          ))}
        </span>
      );

    case "ring":
      return (
        <svg className={styles.ring} viewBox="0 0 120 120">
          <defs>
            <linearGradient id="kpi-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: "var(--c-brass)" }} />
              <stop offset="1" style={{ stopColor: "var(--c-crimson)" }} />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="50" className={styles.ringTrack} />
          <circle
            cx="60"
            cy="60"
            r="50"
            className={styles.ringArc}
            pathLength={100}
            strokeDasharray={`${viz.percent} 100`}
            data-ring
          />
          <text x="60" y="58" className={styles.ringNum}>
            {viz.percent}
          </text>
          <text x="60" y="78" className={styles.ringSub}>
            / 100
          </text>
        </svg>
      );

    case "threshold": {
      const at = (viz.value / viz.max) * 100;
      return (
        <span className={styles.threshold}>
          <span className={styles.track}>
            <span className={styles.fill} style={{ width: `${at}%` }} data-fill />
            <span className={styles.pin} style={{ left: `${at}%` }} />
          </span>
          <span className={styles.scale}>
            <span>0s</span>
            <span style={{ left: `${at}%` }}>{viz.value}s</span>
            <span>{viz.max}s · good</span>
          </span>
        </span>
      );
    }

    case "beforeAfter":
      return (
        <span className={styles.bars}>
          <span className={styles.barRow}>
            <span className={styles.barLabel}>Before</span>
            <span className={styles.track}>
              <span className={`${styles.fill} ${styles.fillMuted}`} style={{ width: "100%" }} data-fill />
            </span>
          </span>
          <span className={styles.barRow}>
            <span className={styles.barLabel}>After</span>
            <span className={styles.track}>
              <span className={styles.fill} style={{ width: `${viz.after}%` }} data-fill />
            </span>
          </span>
        </span>
      );

    case "years": {
      const years = Array.from({ length: viz.to - viz.from + 1 }, (_, i) => viz.from + i);
      return (
        <span className={styles.years}>
          <span className={styles.track}>
            <span className={styles.fill} style={{ width: "100%" }} data-fill />
          </span>
          <span className={styles.yearTicks}>
            {years.map((y) => (
              <span key={y}>
                <i />
                {y}
              </span>
            ))}
          </span>
        </span>
      );
    }
  }
}
