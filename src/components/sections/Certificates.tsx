import { certificates } from "@/content/profile";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { CertificatesMotion } from "./CertificatesMotion";
import styles from "./Certificates.module.css";

export function Certificates() {
  return (
    <section id="certificates" className={`sheet ${styles.section}`} aria-labelledby="certificates-title">
      <div className={styles.grid} aria-hidden="true" />
      <div className="container">
        <header className={styles.head}>
          <RevealHeading id="certificates-title" className={styles.title}>
            Certificates
          </RevealHeading>
          <p className={styles.lede}>Formal training alongside the work: frontend, backend, APIs and performance.</p>
        </header>

        <CertificatesMotion className={styles.cards}>
          {certificates.map((c) => (
            <article key={c.id} className={styles.card} data-cert aria-labelledby={`cert-${c.id}`}>
              <div className={styles.inner} data-cert-inner>
                <span className={styles.glare} aria-hidden="true" data-glare />
                <div className={styles.top}>
                  <span className={styles.mark} aria-hidden="true" translate="no">
                    {c.mark}
                  </span>
                  <span className={styles.kind}>Certificate</span>
                  {c.date ? <span className={styles.date}>{c.date}</span> : null}
                </div>

                <h3 id={`cert-${c.id}`} className={styles.issuer}>
                  {c.issuer}
                </h3>

                <ul className={styles.courses} aria-label={`Courses completed with ${c.issuer}`}>
                  {c.courses.map((course) => (
                    <li key={course}>
                      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                        <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                      {course}
                    </li>
                  ))}
                </ul>

                <div className={styles.foot} aria-hidden="true">
                  <span className={styles.seal} />
                  <span className={styles.line} />
                  <span className={styles.count}>
                    {c.courses.length} {c.courses.length === 1 ? "course" : "courses"}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </CertificatesMotion>
      </div>
    </section>
  );
}
