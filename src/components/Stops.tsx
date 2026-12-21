import Image from "next/image";
import { about, approach, around, education, experience, kpis, layers, person } from "@/content/profile";
import { CairoTime } from "./CairoTime";
import { CopyEmail } from "./CopyEmail";
import styles from "./Stops.module.css";

/** The sections after the work, each on glass over the stars. */

export function About() {
  return (
    <section id="about" data-section="about" className={`${styles.flow} ${styles.about}`} aria-labelledby="about-title">
      <figure className={styles.portrait}>
        <Image
          src={person.portrait.src}
          width={person.portrait.width}
          height={person.portrait.height}
          alt={person.portrait.alt}
          sizes="(max-width: 900px) 60vw, 22rem"
        />
      </figure>
      <div className="panel">
        <h2 id="about-title" className="title">
          {about.pull}
        </h2>
        <dl className={styles.numbers}>
          {kpis.map((k) => (
            <div key={k.id}>
              <dt>
                {k.label}
                {k.how ? <span>{k.how}</span> : null}
              </dt>
              <dd>
                {k.prefix}
                {k.value}
                {k.suffix}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Six layers, from what people see to how it ships. */
export function Stack() {
  return (
    <section id="stack" data-section="stack" className={styles.flow} aria-labelledby="stack-title">
      <header className={styles.head}>
        <h2 id="stack-title">What sits behind the interface</h2>
        <p>Six layers, from what people see to how it ships.</p>
      </header>
      <ol className={styles.layers}>
        {layers.map((layer, i) => (
          <li key={layer.id} className="panel">
            <p className={styles.level}>{String(i + 1).padStart(2, "0")}</p>
            <h3>{layer.name}</h3>
            <p translate="no">{layer.tools.join(", ")}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Approach() {
  return (
    <section id="approach" data-section="stack" className={styles.flow} aria-labelledby="approach-title">
      <div className={`panel ${styles.wide}`}>
        <h2 id="approach-title" className="title">
          How I work
        </h2>
        <ul className={styles.rules}>
          {approach.map((a) => (
            <li key={a.title}>
              <h3>{a.title}</h3>
              <p>{a.body}</p>
            </li>
          ))}
        </ul>
        <dl className={styles.around}>
          {around.map((group) => (
            <div key={group.name}>
              <dt>{group.name}</dt>
              <dd>{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** The path so far, newest first. */
export function Experience() {
  return (
    <section id="experience" data-section="experience" className={styles.flow} aria-labelledby="experience-title">
      <div className={`panel ${styles.wide}`}>
        <h2 id="experience-title" className="title">
          Experience
        </h2>
        <ol className={styles.line}>
          {experience.map((role) => (
            <li key={role.org + role.start} data-now={role.end ? undefined : ""}>
              <p className={styles.when}>
                <time dateTime={role.start}>{role.period}</time>, {role.place}
              </p>
              <h3>
                {role.org}
                {role.end ? null : <span className={styles.now}>Now</span>}
              </h3>
              <p className={styles.job}>{role.title}</p>
              {role.note ? <p>{role.note}</p> : null}
              <ul>
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          ))}
          {education.map((e) => (
            <li key={e.title}>
              <p className={styles.when}>{e.year}</p>
              <h3>{e.title}</h3>
              <p>{e.org}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section data-section="contact" className={`dark ${styles.contact}`} id="contact" aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title">Hiring for a product that has to work, front to back? Let&rsquo;s talk.</h2>
        <p className="lead">I&rsquo;m interested in senior full-stack and frontend roles.</p>
        <div className={styles.email}>
          <a href={`mailto:${person.email}`}>{person.email}</a>
          <CopyEmail email={person.email} />
        </div>
      </div>
      <footer className={styles.footer}>
        <p>
          {person.name}, {person.location}
          <CairoTime />
        </p>
        <div>
          <a href={person.links.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={person.links.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={person.cv} download>
            Download CV
          </a>
        </div>
      </footer>
    </section>
  );
}
