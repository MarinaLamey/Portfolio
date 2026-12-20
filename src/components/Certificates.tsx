import Image from "next/image";
import { certificates, recognition, type Certificate, type Course } from "@/content/profile";
import { CertificateViewer } from "./CertificateViewer";
import styles from "./Certificates.module.css";

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatDate = (iso: string) => longDate.format(new Date(`${iso}T00:00:00Z`));

export function Certificates() {
  const r = recognition;
  return (
    <section id="certificates" data-section="certificates" className={`light ${styles.certificates}`} aria-labelledby="certificates-title">
      <div className="wrap">
        <h2 id="certificates-title" className="title">
          Certificates
        </h2>

        <article className={styles.award} aria-labelledby="award-title">
          <CertificateViewer image={r.image} title={`${r.title}, ${r.org}`} className={styles.thumb}>
            <Image src={r.image.src} width={r.image.width} height={r.image.height} alt="" sizes="(max-width: 860px) 90vw, 40vw" />
            <span className="btn solid">View certificate</span>
          </CertificateViewer>
          <div>
            <h3 id="award-title">
              {r.title}, {r.org}
            </h3>
            <blockquote>
              <p>&ldquo;{r.citation}&rdquo;</p>
            </blockquote>
            <p className={styles.muted}>{r.signedBy}</p>
          </div>
        </article>

        {certificates.map((c) => (
          <article key={c.id} className={styles.issuer} aria-labelledby={`cert-${c.id}`}>
            <div>
              <h3 id={`cert-${c.id}`}>{c.issuer}</h3>
              {c.via ? (
                <p className={styles.muted}>
                  Certificate via <span className={styles.nowrap}>{c.via}</span>
                </p>
              ) : null}
            </div>
            <ul aria-label={`Courses completed with ${c.issuer}`}>
              {c.courses.map((course) => (
                <CourseRow key={course.name} course={course} cert={c} />
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function CourseRow({ course, cert }: { course: Course; cert: Certificate }) {
  const facts = [course.completed ? formatDate(course.completed) : null, course.duration].filter(Boolean);
  return (
    <li className={styles.course}>
      <div>
        <h4>{course.name}</h4>
        {facts.length ? <p className={styles.muted}>{facts.join(", ")}</p> : null}
      </div>
      <div className={styles.actions}>
        {course.image ? (
          <CertificateViewer
            image={course.image}
            title={`${course.name}, ${cert.issuer}`}
            className="btn"
            caption={
              course.code ? (
                <>
                  Verification code <code translate="no">{course.code}</code>, checkable on {cert.via ?? cert.issuer}.
                </>
              ) : undefined
            }
          >
            <span>
              View<span className="visually-hidden"> the {course.name} certificate</span>
            </span>
          </CertificateViewer>
        ) : null}
        {course.verifyUrl ? (
          <a className="btn" href={course.verifyUrl} target="_blank" rel="noopener noreferrer">
            Verify on {cert.via ?? "the issuer's site"}
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        ) : null}
      </div>
    </li>
  );
}
