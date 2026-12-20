import type { CSSProperties } from "react";
import Image from "next/image";
import { about, kpis, person } from "@/content/profile";
import styles from "./About.module.css";

const words = about.pull.split(" ");

export function About() {
  return (
    <section id="about" data-section="about" className={`light ${styles.about}`} aria-labelledby="about-title">
      <div className="wrap">
        <h2 id="about-title" className={styles.statement} style={{ "--n": words.length } as CSSProperties}>
          {words.map((word, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {word}{" "}
            </span>
          ))}
        </h2>

        <div className={styles.body}>
          <Image
            className={styles.portrait}
            src={person.portrait.src}
            width={person.portrait.width}
            height={person.portrait.height}
            alt={person.portrait.alt}
            sizes="(max-width: 860px) 90vw, 36vw"
            quality={85}
          />
          <dl className={styles.numbers}>
            {kpis.map((k) => (
              <div key={k.id}>
                <dt>
                  {k.label}
                  {k.how ? <span>{k.how}</span> : null}
                </dt>
                <dd>
                  {k.prefix}
                  <span className={styles.count} style={{ "--to": k.value } as CSSProperties}>
                    <span>{k.value}</span>
                  </span>
                  {k.suffix}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
