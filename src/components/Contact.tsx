import { person } from "@/content/profile";
import { CairoTime } from "./CairoTime";
import { CopyEmail } from "./CopyEmail";
import { Star } from "./Star";
import styles from "./Contact.module.css";

/** The page ends as it began: the light closes into the star and one sentence is left. */
export function Contact() {
  return (
    <section data-section="contact" className={`dark ${styles.contact}`} aria-labelledby="contact-title">
      {/* Links land here, where the transition has finished. */}
      <span id="contact" className={styles.anchor} />
      <div className={styles.stage}>
        <Star className={styles.star} closing />
        <div className={styles.copy}>
          <h2 id="contact-title" className={styles.title}>
            Hiring for a product that has to work, front to back? Let&rsquo;s talk.
          </h2>
          <p className={styles.lead}>I&rsquo;m interested in senior full-stack and frontend roles.</p>
          <div className={styles.email}>
            <a href={`mailto:${person.email}`}>{person.email}</a>
            <CopyEmail email={person.email} />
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
        </div>
        <div className={`portal ${styles.portal}`} aria-hidden="true" />
      </div>
    </section>
  );
}
