"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, EASE_OUT, MOTION_OK, FINE_POINTER } from "@/lib/gsap";

/**
 * Cards rise in once as the row enters. With a mouse, each card tilts toward
 * the cursor and a soft glare follows it, like light on a printed certificate.
 */
export function CertificatesMotion({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        gsap.from(gsap.utils.toArray("[data-cert]", ref.current), {
          y: 70,
          rotateX: -12,
          opacity: 0,
          duration: 1.2,
          stagger: 0.12,
          ease: EASE_OUT,
          scrollTrigger: { trigger: ref.current, start: "top 82%", once: true },
        });
      });

      mm.add(`${MOTION_OK} and ${FINE_POINTER}`, () => {
        const cleanups = gsap.utils.toArray<HTMLElement>("[data-cert]", ref.current).map((card) => {
          const inner = card.querySelector<HTMLElement>("[data-cert-inner]")!;
          const glare = card.querySelector<HTMLElement>("[data-glare]")!;
          const rx = gsap.quickTo(inner, "rotateX", { duration: 0.6, ease: "power3.out" });
          const ry = gsap.quickTo(inner, "rotateY", { duration: 0.6, ease: "power3.out" });
          const gx = gsap.quickTo(glare, "xPercent", { duration: 0.6, ease: "power3.out" });
          const gy = gsap.quickTo(glare, "yPercent", { duration: 0.6, ease: "power3.out" });

          const move = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            ry(nx * 14);
            rx(-ny * 12);
            gx(nx * 100);
            gy(ny * 100);
            glare.style.opacity = "1";
          };
          const leave = () => {
            rx(0);
            ry(0);
            gx(0);
            gy(0);
            glare.style.opacity = "0";
          };
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerleave", leave);
          return () => {
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerleave", leave);
          };
        });
        return () => cleanups.forEach((c) => c());
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
