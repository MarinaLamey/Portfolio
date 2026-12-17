"use client";

import Image from "next/image";
import { useRef } from "react";
import type { Shot } from "@/content/profile";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import styles from "./Gallery.module.css";

type Frame = { kind: "browser" | "phone"; shot: Shot; caption: string };

/**
 * Project screenshots on one horizontal track.
 * Large screens with motion: the track pins and moves sideways as you scroll,
 * each frame tilting flat as it reaches the centre.
 * Everywhere else: a native horizontal scroller with snap points.
 */
export function Gallery({ frames, label }: { frames: Frame[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 961px)`, () => {
        const root = ref.current!;
        const track = root.querySelector<HTMLElement>("[data-track]")!;
        root.classList.add(styles.isPinned);

        const distance = () => track.scrollWidth - window.innerWidth;
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "center center",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // Each frame straightens and brightens as it passes the middle.
        gsap.utils.toArray<HTMLElement>("[data-frame]", root).forEach((frame) => {
          gsap.fromTo(
            frame,
            { rotateY: -14, scale: 0.92, opacity: 0.55 },
            {
              rotateY: 0,
              scale: 1,
              opacity: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: frame,
                containerAnimation: tween,
                start: "left 95%",
                end: "center 55%",
                scrub: true,
              },
            },
          );
        });

        return () => root.classList.remove(styles.isPinned);
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={styles.gallery}>
      <ul data-track className={styles.track} aria-label={label} tabIndex={0}>
        {frames.map((f) => (
          <li key={f.shot.src} data-frame className={`${styles.frame} ${styles[f.kind]}`}>
            <figure>
              <div className={styles.device}>
                {f.kind === "browser" ? (
                  <div className={styles.bar} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </div>
                ) : null}
                <Image
                  src={f.shot.src}
                  width={f.shot.width}
                  height={f.shot.height}
                  alt={f.shot.alt}
                  sizes={f.kind === "phone" ? "(max-width: 960px) 46vw, 300px" : "(max-width: 960px) 86vw, 62vw"}
                />
              </div>
              <figcaption>{f.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
