import Image from "next/image";
import { caseStudies, type CaseStudy, type Shot } from "@/content/profile";
import { PointerTilt } from "./PointerTilt";
import { Sheet } from "./Sheet";
import styles from "./Work.module.css";

/** Each project is a full-screen scene in its own colour; the next one slides over it. */
export function Work() {
  return (
    <section id="work" data-section="work" className={`light ${styles.work}`} aria-labelledby="work-title">
      <header className={`wrap ${styles.head}`}>
        <h2 id="work-title" className="title">
          Selected work
        </h2>
        <p>
          <i lang="ar-Latn">Negm</i> (<span lang="ar">نجم</span>) is Arabic for star. Look for it in two project names here, and
          all over this page.
        </p>
      </header>
      <div>
        {caseStudies.map((study) => (
          <Scene key={study.id} study={study} />
        ))}
      </div>
    </section>
  );
}

function Scene({ study }: { study: CaseStudy }) {
  const { shots } = study;
  return (
    <div id={study.id} className={styles.slot} data-project={study.id}>
      <article className={styles.scene} aria-labelledby={`${study.id}-title`}>
        <div className={styles.copy}>
          <h3 id={`${study.id}-title`}>{study.name}</h3>
          <p className={styles.kind}>{study.kind}</p>
          <p className={styles.summary}>{study.summary}</p>

          {study.metrics ? (
            <dl className={styles.metrics}>
              {study.metrics.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div className={styles.links}>
            {study.links.map((link, i) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={i === 0 ? "btn solid" : "btn"}
              >
                {link.label}
                <span className="visually-hidden"> of {study.name} (opens in a new tab)</span>
              </a>
            ))}
            <Sheet
              title={`${study.name}: how it's built`}
              className="btn"
              trigger={
                <span>
                  How it&rsquo;s built<span className="visually-hidden">: {study.name}</span>
                </span>
              }
            >
              <Details study={study} />
            </Sheet>
          </div>
        </div>

        {shots ? (
          <PointerTilt className={styles.space}>
            <div className={styles.rig}>
              <div className={styles.devices}>
                <Screen shot={shots.desktop} className={styles.desktop} sizes="(max-width: 860px) 94vw, 60vw" />
                <Screen shot={shots.mobile} className={styles.phone} sizes="(max-width: 860px) 30vw, 16vw" />
              </div>
            </div>
          </PointerTilt>
        ) : null}
      </article>
    </div>
  );
}

function Details({ study }: { study: CaseStudy }) {
  const detail = study.shots?.detail;
  return (
    <div className={styles.details}>
      {detail ? (
        <figure>
          <Screen shot={detail} sizes="(max-width: 1100px) 92vw, 1040px" />
          <figcaption>{detail.caption}</figcaption>
        </figure>
      ) : null}
      <div className={styles.columns}>
        <div>
          <h4>Highlights</h4>
          <ul>
            {study.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
        {study.architecture ? (
          <div>
            <h4>Built with</h4>
            <dl>
              {study.architecture.map((a) => (
                <div key={a.layer}>
                  <dt>{a.layer}</dt>
                  <dd translate="no">{a.tools.join(", ")}</dd>
                </div>
              ))}
            </dl>
            <p>{study.role}.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Screen({ shot, sizes, className = "" }: { shot: Shot; sizes: string; className?: string }) {
  return (
    <Image
      className={`${styles.screen} ${className}`}
      src={shot.src}
      width={shot.width}
      height={shot.height}
      alt={shot.alt}
      sizes={sizes}
    />
  );
}
