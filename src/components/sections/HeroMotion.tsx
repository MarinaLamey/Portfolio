"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, SplitText, ScrollTrigger, EASE_OUT, MOTION_OK, FINE_POINTER } from "@/lib/gsap";

/**
 * Landing sequence:
 * the headline rises letter by letter, the badge and round button pop in,
 * the portrait opens, the orbit line draws itself around it and the sparkle
 * lands, then the corners and the stack ticker fade up.
 * The ticker loops and speeds up with scroll velocity. On scroll the stage
 * recedes under the next section. With reduced motion nothing moves and
 * nothing is hidden.
 */
export function HeroMotion({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(ref);
        const split = SplitText.create(q('[data-split="chars"]'), { type: "words,chars", mask: "chars" });
        gsap.set(q('[data-intro="split"]'), { autoAlpha: 1 });

        const orbitPath = ref.current?.querySelector<SVGPathElement>("[data-orbit-path]") ?? undefined;
        const len = orbitPath ? orbitPath.getTotalLength() : 0;

        const tl = gsap.timeline({ defaults: { ease: EASE_OUT } });
        tl.fromTo(q("[data-stage]"), { scale: 0.97 }, { scale: 1, duration: 1.6 }, 0)
          .fromTo(q("[data-backdrop]"), { autoAlpha: 0, scale: 1.2 }, { autoAlpha: 1, scale: 1.08, duration: 2 }, 0)
          .fromTo(split.chars, { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.03 }, 0.2)
          .fromTo(
            q('[data-intro="frame"]'),
            { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0% round 30px)" },
            { clipPath: "inset(0% 0% 0% 0% round 30px)", duration: 1.4, clearProps: "clipPath" },
            0.35,
          )
          .fromTo(q("[data-photo] img"), { scale: 1.2 }, { scale: 1, duration: 1.8 }, 0.35)
          .fromTo(
            q('[data-intro="pop"]'),
            { autoAlpha: 0, scale: 0.85, rotate: -6 },
            { autoAlpha: 1, scale: 1, rotate: 0, duration: 1, stagger: 0.12, ease: "back.out(1.6)" },
            0.7,
          )
          .fromTo(q('[data-intro="fade"]'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.9);

        if (orbitPath) {
          tl.set(q('[data-intro="orbit"]'), { autoAlpha: 1 }, 0.8)
            .fromTo(
              orbitPath,
              { strokeDasharray: len, strokeDashoffset: len },
              { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" },
              0.8,
            )
            .fromTo(
              q("[data-sparkle]"),
              { scale: 0, rotate: -90, transformOrigin: "50% 50%" },
              { scale: 1, rotate: 0, duration: 0.9, ease: "back.out(2)" },
              2.2,
            );
          // The sparkle keeps a slow twinkle once it has landed.
          gsap.to(q("[data-sparkle]"), {
            scale: 0.72,
            duration: 1.6,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            delay: 3.2,
            transformOrigin: "50% 50%",
          });
        }

        // Ticker: endless loop; scrolling speeds it up, then it eases back.
        const track = q("[data-ticker]")[0];
        if (track) {
          const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
          ScrollTrigger.create({
            trigger: ref.current,
            start: "top top",
            end: "bottom top",
            onUpdate: (self) => {
              const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 6);
              gsap.to(loop, { timeScale: self.direction < 0 ? -boost : boost, duration: 0.2, overwrite: true });
              gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.2, overwrite: false });
            },
          });
        }

        // The stage recedes and dims as the next sheet slides over it.
        const recede = { trigger: ref.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(q("[data-stage]"), { scale: 0.92, ease: "none", scrollTrigger: recede });
        gsap.fromTo(q("[data-dim]"), { opacity: 0 }, { opacity: 0.6, ease: "none", scrollTrigger: recede });
      });

      // Depth with the cursor: portrait and orbit drift against each other.
      mm.add(`${MOTION_OK} and ${FINE_POINTER} and (min-width: 961px)`, () => {
        const root = ref.current!;
        const portrait = root.querySelector<HTMLElement>("[data-portrait]");
        const orbit = root.querySelector<SVGElement>("[data-orbit]");
        const px = portrait ? gsap.quickTo(portrait, "x", { duration: 1, ease: "power3.out" }) : null;
        const py = portrait ? gsap.quickTo(portrait, "y", { duration: 1, ease: "power3.out" }) : null;
        const ox = orbit ? gsap.quickTo(orbit, "x", { duration: 1.2, ease: "power3.out" }) : null;
        const oy = orbit ? gsap.quickTo(orbit, "y", { duration: 1.2, ease: "power3.out" }) : null;

        const move = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          px?.(nx * 14);
          py?.(ny * 10);
          ox?.(nx * -26);
          oy?.(ny * -16);
        };
        root.addEventListener("pointermove", move);
        return () => root.removeEventListener("pointermove", move);
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="top" className={className} aria-label="Introduction">
      {children}
    </section>
  );
}
