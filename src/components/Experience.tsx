import { education, experience } from "@/content/profile";
import { Timeline } from "./Timeline";
import styles from "./Experience.module.css";

export function Experience() {
  return (
    <section id="experience" data-section="experience" className={`light ${styles.experience}`} aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title" className="title">
          Experience
        </h2>

        <Timeline />

        <ol className={styles.roles}>
          {experience.map((role) => (
            <li key={role.org + role.start} className={styles.role}>
              <div className={styles.when}>
                <time dateTime={role.start}>{role.period}</time>
                <span>{role.place}</span>
              </div>
              <div>
                <h3>{role.org}</h3>
                <p className={styles.job}>{role.title}</p>
                {role.note ? <p className={styles.note}>{role.note}</p> : null}
              </div>
              <ul>
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className={styles.role}>
          <p className={styles.when}>Education</p>
          <ul className={styles.education}>
            {education.map((e) => (
              <li key={e.title}>
                <h3>{e.title}</h3>
                <p className={styles.note}>
                  {e.org}, {e.year}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
