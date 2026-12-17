"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, EASE_OUT, MOTION_OK } from "@/lib/gsap";

/**
 * Each KPI tile rises in as it enters, then its number counts up and its
 * little chart draws: dots pop in, bars grow, the ring closes.
 * The markup already holds the final values, so without motion (or JS)
 * every number and chart is shown as-is.
 */
export function KpiMotion({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-kpi]", ref.current).forEach((tile, i) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: tile, start: "top 88%", once: true },
            delay: (i % 3) * 0.08,
          });

          tl.from(tile, { y: 48, opacity: 0, duration: 0.9, ease: EASE_OUT });

          tile.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
            const end = Number(el.dataset.count);
            const n = { v: 0 };
            el.textContent = "0";
            tl.to(
              n,
              {
                v: end,
                duration: 1.4,
                ease: "power2.out",
                onUpdate: () => {
                  el.textContent = String(Math.round(n.v));
                },
              },
              0.15,
            );
          });

          const fills = tile.querySelectorAll("[data-fill]");
          if (fills.length) {
            tl.from(fills, { scaleX: 0, duration: 1.2, stagger: 0.15, ease: "power3.out" }, 0.2);
          }

          const dots = tile.querySelectorAll("[data-dot]");
          if (dots.length) {
            tl.from(dots, { scale: 0, opacity: 0, duration: 0.5, stagger: 0.045, ease: "back.out(2)" }, 0.2);
          }

          const ring = tile.querySelector<SVGCircleElement>("[data-ring]");
          if (ring) {
            tl.from(ring, { attr: { "stroke-dasharray": "0 100" }, duration: 1.4, ease: "power2.out" }, 0.15);
          }
        });
      });
    },
    { scope: ref },
  );

  return (
    <ul ref={ref} className={className}>
      {children}
    </ul>
  );
}
