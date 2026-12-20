import { hero, person } from "@/content/profile";
import { Star } from "./Star";
import styles from "./Opening.module.css";

/**
 * One sentence and one star. On scroll the star opens into the sky, then the
 * next section arrives through a star-shaped opening.
 */
export function Opening() {
  return (
    <section id="top" className={`dark ${styles.scroll}`} aria-label="Introduction">
      <div className={styles.stage}>
        <Star className={styles.star} />
        <div className={styles.copy}>
          <h1 className={styles.headline}>
            <span className="visually-hidden">
              {person.name}, {person.title}.{" "}
            </span>
            <span className={styles.row}>
              <span>
                I build the interface <WindowIcon />
              </span>
            </span>{" "}
            <span className={styles.row}>
              <span>
                and the systems <LayersIcon />
              </span>
            </span>{" "}
            <span className={styles.row}>
              <span>behind it.</span>
            </span>
          </h1>

          <div className={styles.foot}>
            <p>{hero.intro}</p>
            <div className={styles.actions}>
              <a href="#work" className="btn solid">
                See my work
              </a>
              <a href={person.cv} download className="btn">
                Download CV
              </a>
            </div>
          </div>
        </div>
        <div className={`portal ${styles.portal}`} aria-hidden="true" />
      </div>
    </section>
  );
}

function WindowIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1.5" y="1.5" width="37" height="37" rx="10" fill="#000" />
      <path d="M1.5 13h37M7.5 7.3h.1M12.5 7.3h.1" />
      <path className={styles.iconInk} d="M15 18.5 27 24.5 21.6 26.1 19.4 31.2Z" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 40 40" aria-hidden="true">
      <path className={styles.iconInk} d="M20 4 36 12 20 20 4 12Z" />
      <path d="M4 20 20 28 36 20M4 28 20 36 36 28" />
    </svg>
  );
}
