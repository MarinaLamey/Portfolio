import { education, experience } from "@/content/profile";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { ScrollFocus } from "@/components/ui/ScrollFocus";
import styles from "./Experience.module.css";

export function Experience() {
  return (
    <section id="experience" className={`sheet ${styles.experience}`} aria-labelledby="experience-title">
      <div className="container">
        <RevealHeading id="experience-title" className={styles.title}>
          Experience
        </RevealHeading>

        <ScrollFocus className={styles.timelineWrap}>
          <span className={styles.rail} aria-hidden="true">
            <span className={styles.railFill} data-line />
          </span>
          <ol className={styles.timeline}>
            {experience.map((role) => (
              <li key={role.org + role.start} className={styles.role} data-focus-item>
                <span className={styles.marker} aria-hidden="true" />
                <div className={styles.when}>
                  <time dateTime={role.start}>{role.period}</time>
                  <span>{role.place}</span>
                </div>
                <div className={styles.what}>
                  <h3>{role.title}</h3>
                  <p className={styles.org}>{role.org}</p>
                  {role.note ? <p className={styles.note}>{role.note}</p> : null}
                  <ul className={styles.points}>
                    {role.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </ScrollFocus>

        <div className={styles.extra}>
          <div>
            <h3 className={styles.extraTitle}>Education</h3>
            <ul className={styles.extraList}>
              {education.map((e) => (
                <li key={e.title}>
                  <strong>{e.title}</strong>
                  <span>
                    {e.org}, {e.year}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
