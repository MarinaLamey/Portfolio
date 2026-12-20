"use client";

import { useEffect, useRef } from "react";

/** Draws nothing until the page is readable; the 3D code arrives after the text. */
export function Star({ className, closing = false }: { className?: string; closing?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let stop: (() => void) | undefined;
    let gone = false;
    // The closing star is only prepared when the visitor is nearly there.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void import("./drawStar").then(({ drawStar }) => {
          if (!gone) stop = drawStar(canvas, closing);
        });
      },
      { rootMargin: "60%" },
    );
    near.observe(canvas);
    return () => {
      gone = true;
      near.disconnect();
      stop?.();
    };
  }, [closing]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
