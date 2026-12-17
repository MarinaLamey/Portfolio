import { caseStudies, type CaseStudy } from "@/content/profile";
import { Button } from "@/components/ui/Button";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { Gallery } from "./Gallery";
import styles from "./Work.module.css";

export function Work() {
  const features = caseStudies.filter((s) => s.shots);
  const rest = caseStudies.filter((s) => !s.shots);
  return (
    <section id="work" className={`surface-light sheet ${styles.work}`} aria-labelledby="work-title">
      <header className={`container ${styles.head}`}>
        <RevealHeading id="work-title" className={styles.title}>
          Selected work
        </RevealHeading>
        <p className={styles.lede}>
          From the screen down to the data.
        </p>
      </header>

      {features.map((s, i) => (
        <FeatureStudy key={s.id} study={s} next={i > 0} />
      ))}
      {rest.map((s) => (
        <div key={s.id} className="container">
          <CompactStudy study={s} />
        </div>
      ))}
    </section>
  );
}

function Meta({ study }: { study: CaseStudy }) {
  return (
    <dl className={styles.meta}>
      <div>
        <dt>Role</dt>
        <dd>{study.role}</dd>
      </div>
      <div>
        <dt>Stack</dt>
        <dd>
          <ul className={styles.stack}>
            {study.stack.map((t) => (
              <li key={t} translate="no">
                {t}
              </li>
            ))}
          </ul>
        </dd>
      </div>
    </dl>
  );
}

function ProjectName({ name, className }: { name: string; className: string }) {
  // Bodoni's hyphen is a hairline at display sizes; set it in the sans so it reads.
  return (
    <span className={className}>
      {name.split("-").map((part, i) => (
        <span key={i}>
          {i > 0 ? <span className={styles.hyphen}>-</span> : null}
          {part}
        </span>
      ))}
    </span>
  );
}

function FeatureStudy({ study, next }: { study: CaseStudy; next?: boolean }) {
  const shots = study.shots!;
  const frames = [
    { kind: "browser" as const, shot: shots.desktop, caption: shots.desktop.caption ?? "" },
    { kind: "phone" as const, shot: shots.mobile, caption: shots.mobile.caption ?? "" },
    ...(shots.detail ? [{ kind: "browser" as const, shot: shots.detail, caption: shots.detail.caption ?? "" }] : []),
  ];

  return (
    <article className={`${styles.feature} ${next ? styles.featureNext : ""}`} aria-labelledby={`${study.id}-title`}>
      <div className={`container ${styles.featureHead}`}>
        <div>
          <p className={styles.kind}>{study.kind}</p>
          <h3 id={`${study.id}-title`} className={styles.nameWrap}>
            <ProjectName name={study.name} className={styles.name} />
          </h3>
          <p className={styles.summary}>{study.summary}</p>
          <div className={styles.links}>
            {study.links.map((l, i) => (
              <Button
                key={l.href + l.label}
                href={l.href}
                tone="onLight"
                variant={i === 0 ? "solid" : "outline"}
                icon="external"
                target="_blank"
                rel="noopener noreferrer"
              >
                {l.label}
              </Button>
            ))}
          </div>
        </div>
        {study.metrics ? (
          <dl className={styles.metrics}>
            {study.metrics.map((m) => (
              <div key={m.label} className={styles.metric}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      <Gallery frames={frames} label={`${study.name} screenshots`} />

      <div className={`container ${styles.build}`}>
        {study.architecture ? (
          <div className={styles.arch}>
            <h4 className={styles.blockTitle}>How it is built</h4>
            <ol className={styles.archStack}>
              {study.architecture.map((a, i) => (
                <li key={a.layer} className={styles.archRow}>
                  <span className={styles.archIndex} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.archLayer}>{a.layer}</span>
                  <ul className={styles.archTools}>
                    {a.tools.map((t) => (
                      <li key={t} translate="no">
                        {t}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        <div className={styles.hl}>
          <h4 className={styles.blockTitle}>Highlights</h4>
          <Highlights items={study.highlights} />
        </div>
      </div>
    </article>
  );
}

function CompactStudy({ study }: { study: CaseStudy }) {
  return (
    <article className={styles.compact} aria-labelledby={`${study.id}-title`}>
      <div className={styles.compactText}>
        <p className={styles.kind}>{study.kind}</p>
        <h3 id={`${study.id}-title`} className={styles.nameSmall}>
          {study.name}
        </h3>
        <p className={styles.summary}>{study.summary}</p>
        <Highlights items={study.highlights} />
        <div className={styles.links}>
          {study.links.map((l) => (
            <Button
              key={l.href + l.label}
              href={l.href}
              tone="onLight"
              variant="outline"
              icon="external"
              target="_blank"
              rel="noopener noreferrer"
            >
              {l.label}
            </Button>
          ))}
        </div>
      </div>

      <div className={styles.flow} aria-hidden="true">
        <div className={styles.flowNode}>
          <span>Search box &amp; pager</span>
        </div>
        <div className={styles.flowEdge} />
        <div className={`${styles.flowNode} ${styles.flowStore}`}>
          <span>Redux store</span>
          <small>thunk actions fetch TMDB</small>
        </div>
        <div className={styles.flowSplit}>
          <div className={styles.flowNode}>
            <span>Movie grid</span>
          </div>
          <div className={styles.flowNode}>
            <span>Page count</span>
          </div>
        </div>
        <p className={styles.flowNote}>Each film page loads its own details by ID.</p>
      </div>
      <div className={styles.compactMeta}>
        <Meta study={study} />
      </div>
    </article>
  );
}

function Highlights({ items }: { items: string[] }) {
  return (
    <ul className={styles.highlights}>
      {items.map((h) => (
        <li key={h}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8.5l3 3 7-7" />
          </svg>
          {h}
        </li>
      ))}
    </ul>
  );
}
