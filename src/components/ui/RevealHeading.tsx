"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, SplitText, EASE_OUT, MOTION_OK } from "@/lib/gsap";

type Props = {
  as?: "h2" | "h3";
  id?: string;
  className?: string;
  children: ReactNode;
};

/**
 * A heading whose lines rise out of a mask the first time it scrolls into view.
 * Lines are re-split when the width changes (autoSplit), so wrapping stays right.
 * SplitText keeps the full text readable to screen readers.
 */
export function RevealHeading({ as: Tag = "h2", id, className, children }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = ref.current!;
        let played = false;
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            if (played) return;
            return gsap.from(self.lines, {
              yPercent: 112,
              duration: 1.15,
              stagger: 0.09,
              ease: EASE_OUT,
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
                onEnter: () => {
                  played = true;
                },
              },
            });
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
