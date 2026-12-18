import { person } from "@/content/profile";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/ui/Magnetic";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { CopyEmail } from "./CopyEmail";
import styles from "./Contact.module.css";

export function Contact() {
  return (
    <section id="contact" className={`sheet ${styles.contact}`} aria-labelledby="contact-title">
      <div className={styles.glow} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <RevealHeading id="contact-title" className={styles.title}>
          Hiring for a product that has to work, front to back? Let&rsquo;s talk.
        </RevealHeading>

        <div className={styles.row}>
          <p className={styles.lede}>
            I&rsquo;m interested in senior full-stack and frontend roles. The fastest way to reach me is email.
          </p>
          <div className={styles.emailGroup}>
            <Magnetic strength={0.18}>
              <a className={styles.email} href={`mailto:${person.email}`}>
                <span>{person.email}</span>
                <svg viewBox="0 0 16 16" width="22" height="22" aria-hidden="true">
                  <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </a>
            </Magnetic>
            <CopyEmail email={person.email} />
          </div>
        </div>

        <div className={styles.actions}>
          <Magnetic>
            <Button href={person.links.linkedin} variant="outline" icon="external" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </Button>
          </Magnetic>
          <Magnetic>
            <Button href={person.links.github} variant="outline" icon="external" target="_blank" rel="noopener noreferrer">
              GitHub
            </Button>
          </Magnetic>
          <Magnetic>
            <Button href={person.cv} icon="download" download>
              Download CV
            </Button>
          </Magnetic>
        </div>
      </div>

      <footer className={`container ${styles.footer}`}>
        <span>{person.name}</span>
        <span>{person.location}</span>
        <span>Built with Next.js, TypeScript and GSAP</span>
      </footer>
    </section>
  );
}
