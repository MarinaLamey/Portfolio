import { certificates, recognition, type Certificate, type Course } from "@/content/profile";
import { CertificateViewer } from "./CertificateViewer";
import styles from "./Certificates.module.css";

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatDate = (iso: string) => longDate.format(new Date(`${iso}T00:00:00Z`));

/** The gallery. The frames on the wall are the real certificates; the panel opens and verifies them. */
export function Certificates() {
  const r = recognition;
  return (
    <section
      id="certificates"
      data-section="certificates"
      className={styles.gallery}
      aria-labelledby="certificates-title"
    >
      <div className="panel light">
        <h2 id="certificates-title" className="title">
          Certificates
        </h2>

        <article className={styles.award} aria-labelledby="award-title">
          <h3 id="award-title">
            {r.title}, {r.org}
          </h3>
          <blockquote>
            <p className="lead">&ldquo;{r.citation}&rdquo;</p>
          </blockquote>
          <p className={styles.muted}>{r.signedBy}</p>
          <CertificateViewer image={r.image} title={`${r.title}, ${r.org}`} className="btn solid">
            View certificate
          </CertificateViewer>
        </article>

        {certificates.map((c) => (
          <article key={c.id} className={styles.issuer} aria-labelledby={`cert-${c.id}`}>
            <h3 id={`cert-${c.id}`}>{c.issuer}</h3>
            {c.via ? (
              <p className={styles.muted}>
                Certificate via <span className={styles.nowrap}>{c.via}</span>
              </p>
            ) : null}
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
      {course.image || course.verifyUrl ? (
        <div className="buttons">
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
              Verify
              <span className="visually-hidden">
                {" "}
                on {cert.via ?? "the issuer's site"} (opens in a new tab)
              </span>
            </a>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
