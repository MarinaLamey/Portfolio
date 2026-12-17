import { around, layers } from "@/content/profile";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { ScrollFocus } from "@/components/ui/ScrollFocus";
import styles from "./Layers.module.css";

/**
 * The stack, top to bottom, as a bold editorial list.
 * While scrolling, the row in the middle of the screen fills in and glows;
 * the others stay as outlined type. A rail on the left fills as you go.
 * Without motion every row is shown filled.
 */
export function Layers() {
  return (
    <section id="stack" className={`sheet ${styles.section}`} aria-labelledby="stack-title">
      <div className={styles.glow} aria-hidden="true" />
      <div className="container">
        <header className={styles.head}>
          <RevealHeading id="stack-title" className={styles.title}>
            Under the interface
          </RevealHeading>
          <p className={styles.intro}>
            Six layers, from the screen down to the server.
          </p>
        </header>

        <ScrollFocus className={styles.listWrap}>
          <span className={styles.rail} aria-hidden="true">
            <span className={styles.railFill} data-line />
          </span>
          <ol className={styles.list}>
            {layers.map((layer, i) => (
              <li key={layer.id} className={styles.row} data-focus-item>
                <span className={styles.index} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.name}>{layer.name}</h3>
                <div className={styles.detail}>
                  <ul className={styles.tools} aria-label={`${layer.name} tools`}>
                    {layer.tools.map((t) => (
                      <li key={t} translate="no">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </ScrollFocus>

        <div className={styles.around}>
          <h3 className={styles.aroundTitle}>Across every layer</h3>
          <div className={styles.aroundGrid}>
            {around.map((group) => (
              <div key={group.name} className={styles.group}>
                <h4>{group.name}</h4>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
