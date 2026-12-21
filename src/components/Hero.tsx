import { hero, person } from "@/content/profile";
import styles from "./Hero.module.css";

/** The opening: the name beside the star it comes from. */
export function Hero() {
  return (
    <section id="top" className={`dark ${styles.hero}`} aria-labelledby="name">
      <p className={styles.role}>
        {person.title}
        <span className={styles.caret} aria-hidden="true" />
      </p>
      <h1 id="name">
        Marina
        <br />
        Lamey
      </h1>
      <p className={styles.intro}>{hero.intro}</p>
      <div className={`buttons ${styles.buttons}`}>
        <a href="#work" className="btn solid">
          See my work
        </a>
        <a href={person.cv} download className="btn">
          Download CV
        </a>
      </div>
    </section>
  );
}
