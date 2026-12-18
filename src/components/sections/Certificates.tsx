import Image from "next/image";
import { certificates, recognition, type Certificate, type Course } from "@/content/profile";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { CertificateViewer } from "./CertificateViewer";
import { CertificatesMotion } from "./CertificatesMotion";
import styles from "./Certificates.module.css";

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatDate = (iso: string) => longDate.format(new Date(`${iso}T00:00:00Z`));

export function Certificates() {
  return (
    <section id="certificates" className={`sheet ${styles.section}`} aria-labelledby="certificates-title">
      <div className={styles.grid} aria-hidden="true" />
      <div className="container">
        <header className={styles.head}>
          <RevealHeading id="certificates-title" className={styles.title}>
            Certificates
          </RevealHeading>
          <p className={styles.lede}>
            Recognition at work, and formal training alongside it: frontend, backend, APIs and performance.
          </p>
        </header>

        <Recognition />

        <CertificatesMotion className={styles.cards}>
          {certificates.map((c) => (
            <IssuerCard key={c.id} cert={c} />
          ))}
        </CertificatesMotion>
      </div>
    </section>
  );
}

function Recognition() {
  const r = recognition;
  return (
    <article className={styles.award} aria-labelledby="award-title">
      <CertificateViewer image={r.image} title={`${r.title}, ${r.org}`} className={styles.awardThumb}>
        <Image src={r.image.src} width={r.image.width} height={r.image.height} alt="" sizes="(max-width: 960px) 90vw, 420px" />
        <span className={styles.awardZoom}>View certificate</span>
      </CertificateViewer>
      <div className={styles.awardText}>
        <p className={styles.awardKind}>Recognition from {r.org}</p>
        <h3 id="award-title" className={styles.awardTitle}>
          {r.title}
        </h3>
        <blockquote className={styles.citation}>
          <p>&ldquo;{r.citation}&rdquo;</p>
        </blockquote>
        <p className={styles.signed}>{r.signedBy}</p>
      </div>
    </article>
  );
}

function IssuerCard({ cert: c }: { cert: Certificate }) {
  return (
    <article className={styles.card} data-cert aria-labelledby={`cert-${c.id}`}>
      <div className={styles.inner} data-cert-inner>
        <span className={styles.glare} aria-hidden="true" data-glare />
        <div className={styles.top}>
          <span className={styles.mark} aria-hidden="true" translate="no">
            {c.mark}
          </span>
          <span className={styles.kind}>
            Certificate{c.via ? <> via <span className={styles.nowrap}>{c.via}</span></> : null}
          </span>
          {c.date ? <span className={styles.date}>{c.date}</span> : null}
        </div>

        <h3 id={`cert-${c.id}`} className={styles.issuer}>
          {c.issuer}
        </h3>

        <ul className={styles.courses} aria-label={`Courses completed with ${c.issuer}`}>
          {c.courses.map((course) => (
            <CourseRow key={course.name} course={course} issuer={c.issuer} via={c.via} />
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
  );
}

function CourseRow({ course, issuer, via }: { course: Course; issuer: string; via?: string }) {
  const facts = [course.duration, course.completed ? `completed ${formatDate(course.completed)}` : null].filter(Boolean);
  return (
    <li className={styles.course}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <div className={styles.courseBody}>
        <span className={styles.courseName}>{course.name}</span>
        {facts.length ? <span className={styles.courseFacts}>{facts.join(", ")}</span> : null}
        {course.image || course.verifyUrl ? (
          <span className={styles.courseActions}>
            {course.image ? (
              <CertificateViewer
                image={course.image}
                title={`${course.name}, ${issuer}`}
                className={styles.action}
                caption={
                  course.code ? (
                    <>
                      Verification code{" "}
                      <code translate="no">{course.code}</code>, checkable on {via ?? issuer}.
                    </>
                  ) : undefined
                }
              >
                View<span className="visually-hidden"> the {course.name} certificate</span>
              </CertificateViewer>
            ) : null}
            {course.verifyUrl ? (
              <a className={styles.action} href={course.verifyUrl} target="_blank" rel="noopener noreferrer">
                Verify on {via ?? "the issuer's site"}
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                  <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ) : null}
          </span>
        ) : null}
      </div>
    </li>
  );
}
