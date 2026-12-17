import Image from "next/image";
import { hero, person } from "@/content/profile";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/ui/Magnetic";
import { HeroMotion } from "./HeroMotion";
import styles from "./Hero.module.css";

const ticker = ["React", "Next.js", "Node.js", "NestJS", "Kafka", "PostgreSQL", "TypeScript", "Redis"];
const apps = hero.apps;

export function Hero() {
  return (
    <HeroMotion className={styles.hero}>
      <div className={styles.stage} data-stage>
        <div className={styles.backdrop} aria-hidden="true" data-backdrop />
        <div className={styles.grid} aria-hidden="true" />
        <div className={styles.beam} aria-hidden="true" />
        <div className={styles.shade} aria-hidden="true" />

        <h1 className="visually-hidden">
          {person.name}, {person.title}
        </h1>

        {/* Headline: two stacked lines, the second offset, with a badge set into the gap */}
        <p className={styles.headline}>
          <span className={styles.line1} data-split="chars" data-intro="split">
            I build the
          </span>
          <span className={styles.line2Row}>
            <span className={styles.badge} data-intro="pop">
              <span className={styles.badgeNumber}>{apps}</span>
              <span className={styles.badgeText}>
                production apps
                <br />
                shipped since 2020
              </span>
            </span>
            <span className={styles.line2} data-split="chars" data-intro="split">
              interface
            </span>
          </span>
        </p>

        <div className={styles.topRight} data-intro="fade">
          <p className={styles.identity}>
            {person.name}
            <span>{person.title}</span>
          </p>
        </div>

        {/* Portrait with an orbit line and a sparkle */}
        <div className={styles.portraitWrap}>
          <figure className={styles.portrait} data-intro="frame" data-portrait>
            <div className={styles.photo} data-photo>
              <Image
                src={person.portrait.src}
                width={person.portrait.width}
                height={person.portrait.height}
                alt={person.portrait.alt}
                sizes="(max-width: 960px) 70vw, 30vw"
                quality={85}
                preload
                fetchPriority="high"
              />
            </div>
          </figure>
          <svg className={styles.orbit} viewBox="0 0 600 700" aria-hidden="true" data-orbit data-intro="orbit">
            <path
              data-orbit-path
              d="M300 40 C 520 40, 590 260, 560 420 C 530 600, 360 690, 250 660 C 110 620, 20 470, 50 300 C 80 140, 170 60, 300 40 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              data-sparkle
              d="M560 300 C 562 318 566 322 584 324 C 566 326 562 330 560 348 C 558 330 554 326 536 324 C 554 322 558 318 560 300 Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className={styles.bottomLeft} data-intro="fade">
          <p className={styles.sub}>and the systems behind it.</p>
          <p className={styles.statement}>{hero.statement}</p>
          <div className={styles.actions}>
            <Magnetic>
              <Button href="#work" icon="down">
                View my work
              </Button>
            </Magnetic>
            <Magnetic>
              <Button href={person.cv} variant="outline" icon="download" download>
                Download CV
              </Button>
            </Magnetic>
          </div>
        </div>

        <div className={styles.bottomRight}>
          <div className={styles.roundWrap}>
            <Magnetic strength={0.2}>
              <a href="#contact" className={styles.round} data-intro="pop" aria-label="Let's talk: go to contact">
                <svg className={styles.roundText} viewBox="0 0 200 200" aria-hidden="true">
                  <defs>
                    <path id="round-path" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
                  </defs>
                  <text>
                    <textPath href="#round-path" textLength="458" lengthAdjust="spacing">
                      LET&rsquo;S TALK &bull; OPEN TO ROLES &bull; LET&rsquo;S TALK &bull; OPEN TO ROLES &bull;&nbsp;
                    </textPath>
                  </text>
                </svg>
                <svg className={styles.roundArrow} viewBox="0 0 16 16" width="26" height="26" aria-hidden="true">
                  <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </a>
            </Magnetic>
          </div>

          <p className={styles.now} data-intro="fade">
            <span className={styles.nowDot} aria-hidden="true" />
            <span>
              Currently Senior Frontend Engineer
              <br />
              at MI Technologies, fintech
            </span>
          </p>
        </div>

        {/* Giant ticker of the stack, running across the bottom */}
        <div className={styles.ticker} aria-hidden="true" data-intro="fade">
          <div className={styles.tickerTrack} data-ticker>
            {[0, 1].map((copy) => (
              <span key={copy} className={styles.tickerGroup}>
                {ticker.map((t) => (
                  <span key={t + copy} className={styles.tickerItem}>
                    {t}
                    <span className={styles.tickerDash} />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.dim} aria-hidden="true" data-dim />
      </div>
    </HeroMotion>
  );
}
