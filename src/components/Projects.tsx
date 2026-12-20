import Image from "next/image";
import { caseStudies, type CaseStudy } from "@/content/profile";
import { Sheet } from "./Sheet";
import styles from "./Projects.module.css";

/** Three projects, three buildings. Each section holds the camera in front of its own. */
export function Projects() {
  return (
    <div id="work" data-section="work">
      {caseStudies.map((study) => (
        <section key={study.id} id={study.id} data-stop={study.id} className={styles.stop} aria-labelledby={`${study.id}-title`}>
          <div className={styles.hold}>
            <article className="panel light">
              <h2 id={`${study.id}-title`} className="title">
                {study.name}
              </h2>
              <p className={styles.kind}>{study.kind}</p>
              <p className={`lead ${styles.summary}`}>{study.summary}</p>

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

              <div className="buttons">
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
            </article>
          </div>
        </section>
      ))}
    </div>
  );
}

function Details({ study }: { study: CaseStudy }) {
  const { shots } = study;
  return (
    <div className={styles.details}>
      {shots ? (
        <div className={styles.shots}>
          {[shots.desktop, shots.detail].map((shot) =>
            shot ? (
              <figure key={shot.src}>
                <Image src={shot.src} width={shot.width} height={shot.height} alt={shot.alt} sizes="(max-width: 700px) 90vw, 520px" />
                <figcaption>{shot.caption}</figcaption>
              </figure>
            ) : null,
          )}
        </div>
      ) : null}
      <div className={styles.columns}>
        <div>
          <h3>Highlights</h3>
          <ul>
            {study.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
        {study.architecture ? (
          <div>
            <h3>Built with</h3>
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
