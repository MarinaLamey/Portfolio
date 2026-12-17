"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";

/**
 * Marks whichever child item is crossing the middle of the viewport with
 * data-active, so CSS can bring it forward and let the others recede.
 * Optionally draws a progress line (any element with data-line) as you scroll.
 * Without motion every item stays fully visible.
 */
export function ScrollFocus({
  children,
  className,
  itemSelector = "[data-focus-item]",
}: {
  children: ReactNode;
  className?: string;
  itemSelector?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const root = ref.current!;
        root.dataset.focusing = "true";
        const items = gsap.utils.toArray<HTMLElement>(itemSelector, root);
        const triggers = items.map((item) =>
          ScrollTrigger.create({
            trigger: item,
            start: "top 55%",
            end: "bottom 55%",
            onToggle: (self) => {
              if (self.isActive) item.dataset.active = "true";
              else delete item.dataset.active;
            },
          }),
        );

        const line = root.querySelector<HTMLElement>("[data-line]");
        if (line) {
          gsap.fromTo(
            line,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top 60%", end: "bottom 60%", scrub: true },
            },
          );
        }

        return () => {
          triggers.forEach((t) => t.kill());
          items.forEach((i) => delete i.dataset.active);
          delete root.dataset.focusing;
        };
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
