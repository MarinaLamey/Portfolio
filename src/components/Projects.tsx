import Image from "next/image";
import type { CaseStudy } from "@/content/profile";
import styles from "./Projects.module.css";

/** The pop-up for a project: pictures, highlights and what it is built with. */
export function Details({ study }: { study: CaseStudy }) {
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
