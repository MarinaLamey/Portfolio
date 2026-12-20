import { approach, around, layers } from "@/content/profile";
import { Layers } from "./Layers";
import styles from "./Stack.module.css";

export function Stack() {
  return (
    <section id="stack" data-section="stack" className={`dark ${styles.stack}`} aria-labelledby="stack-title">
      <div className="wrap">
        <h2 id="stack-title" className={`title ${styles.title}`}>
          What sits behind the interface
        </h2>

        <Layers layers={layers} />

        <div className={styles.around}>
          {around.map((group) => (
            <div key={group.name}>
              <h3>{group.name}</h3>
              <p>{group.items.join(", ")}</p>
            </div>
          ))}
        </div>

        <div id="approach" className={styles.approach}>
          <h2 className={styles.subtitle}>How I work</h2>
          <ul>
            {approach.map((a) => (
              <li key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
