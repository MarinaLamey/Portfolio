import { approach } from "@/content/profile";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { ScrollFocus } from "@/components/ui/ScrollFocus";
import styles from "./Approach.module.css";

export function Approach() {
  return (
    <section id="approach" className={`sheet ${styles.approach}`} aria-labelledby="approach-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.side}>
          <RevealHeading id="approach-title" className={styles.title}>
            How I work
          </RevealHeading>
          <p className={styles.intro}>
            What I bring to a team on day one.
          </p>
        </div>
        <ScrollFocus className={styles.listWrap}>
          <ul className={styles.list}>
            {approach.map((a) => (
              <li key={a.title} className={styles.item} data-focus-item>
                <span className={styles.tag}>{a.tag}</span>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </li>
            ))}
          </ul>
        </ScrollFocus>
      </div>
    </section>
  );
}
