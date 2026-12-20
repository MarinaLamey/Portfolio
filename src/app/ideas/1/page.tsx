import type { Metadata } from "next";
import Image from "next/image";
import { about, caseStudies, person } from "@/content/profile";
import { PointerTilt } from "@/components/PointerTilt";
import { Switch } from "../Switch";
import styles from "./lens.module.css";

export const metadata: Metadata = { title: "Idea 1", robots: { index: false, follow: false } };

const [first, last] = person.shortName.split(" ");

/**
 * Through my glasses. The visitor meets Marina, then the scroll flies through
 * the lens of the glasses into the way Marina sees interfaces.
 */
export default function Lens() {
  const shot = caseStudies[0].shots!.desktop;
  return (
    <>
      <Switch now={1} />
      <main id="main">
        <article className={styles.scroll}>
          <PointerTilt className={styles.stage}>
            <div className={styles.scene}>
              <div className={styles.wall} />
              <p className={`${styles.name} ${styles.behind}`} aria-hidden="true">
                {first}
              </p>
              <Image
                className={styles.portrait}
                src="/images/marina-cutout.webp"
                width={900}
                height={1125}
                alt={person.portrait.alt}
                sizes="(max-width: 760px) 130vw, 92svh"
                quality={85}
                preload
              />
              <p className={`${styles.name} ${styles.front}`} aria-hidden="true">
                {last}
              </p>
            </div>

            <div className={styles.copy}>
              <h1>
                <span className="visually-hidden">{person.name}. </span>
                {person.title}
              </h1>
              <p>I build interfaces, and the systems behind them.</p>
              <a href="#inside" className={styles.look}>
                See what I see
              </a>
            </div>

            <div className={styles.inside}>
              <div className={styles.view}>
                <h2>{about.pull}</h2>
                <Image src={shot.src} width={shot.width} height={shot.height} alt={shot.alt} sizes="60vw" />
              </div>
            </div>
          </PointerTilt>
          <span id="inside" className={styles.anchor} />
        </article>
      </main>
    </>
  );
}
