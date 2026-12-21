import Image from "next/image";
import type { CSSProperties } from "react";
import { caseStudies } from "@/content/profile";
import { Details } from "./Projects";
import { Sheet } from "./Sheet";
import styles from "./Work.module.css";

/** The light each project gives off, behind its devices. */
const glow: Record<string, string> = {
  "n-negm-cartilla": "255 90 150",
  negmcinema: "255 190 90",
  "kanban-dashboard": "255 80 90",
};

/** Selected work: each project on a laptop and a phone, floating in space. */
export function Work() {
  return (
    <section id="work" data-section="work" className={`dark ${styles.work}`} aria-labelledby="work-title">
      <header className={styles.head}>
        <h2 id="work-title">Selected work</h2>
        <p>Three products I built on my own, from the interface to the server.</p>
      </header>

      {caseStudies.map((study, i) => (
        <article
          key={study.id}
          id={study.id}
          className={`${styles.project} ${i % 2 ? styles.flip : ""}`}
          style={{ "--glow": glow[study.id] ?? "160 140 255" } as CSSProperties}
          aria-labelledby={`${study.id}-title`}
        >
          {study.showcase ? (
            <div className={styles.devices}>
              <div className={styles.laptop}>
                <div className={styles.screen}>
                  <Image
                    src={study.showcase.desktop.src}
                    width={study.showcase.desktop.width}
                    height={study.showcase.desktop.height}
                    alt={study.showcase.desktop.alt}
                    sizes="(max-width: 900px) 92vw, 58vw"
                    quality={85}
                  />
                </div>
                <div className={styles.base} />
              </div>
              <div className={styles.phone}>
                <Image
                  src={study.showcase.phone.src}
                  width={study.showcase.phone.width}
                  height={study.showcase.phone.height}
                  alt={study.showcase.phone.alt}
                  sizes="(max-width: 900px) 28vw, 15vw"
                  quality={85}
                />
              </div>
            </div>
          ) : null}

          <div className={styles.text}>
            <p className={styles.kind}>{study.kind}</p>
            <h3 id={`${study.id}-title`}>{study.name}</h3>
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
            <div className="buttons">
              {study.links.map((link, n) => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className={n === 0 ? "btn solid" : "btn"}>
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
        </article>
      ))}
    </section>
  );
}
