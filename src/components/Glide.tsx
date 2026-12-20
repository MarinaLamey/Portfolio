"use client";

import { useEffect } from "react";

/**
 * A calmer scroll: the wheel moves the page a little less and the page glides
 * to a stop. Touch, keyboard and the scrollbar stay the browser's own, and with
 * reduced motion none of this loads.
 */
export function Glide() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false;
    let end: (() => void) | undefined;

    void import("lenis").then(({ default: Lenis }) => {
      if (gone) return;
      const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.075,
        wheelMultiplier: 0.7,
        // Sheets and the menu scroll by themselves
        prevent: (node) => node.matches("dialog, [popover]"),
      });

      /** Links to the next stop walk there; far ones go straight, as the camera does. */
      const onClick = (e: MouseEvent) => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const link = e.target instanceof Element && e.target.closest<HTMLAnchorElement>('a[href^="#"]');
        const target = link && document.getElementById(link.hash.slice(1));
        if (!target) return;
        if (Math.abs(target.getBoundingClientRect().top) > innerHeight * 2) {
          lenis.scrollTo(target, { immediate: true, force: true });
          return;
        }
        e.preventDefault();
        lenis.scrollTo(target, {
          duration: 1.8,
          easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2),
          // The browser then does its part: the address, history and keyboard focus
          onComplete: () => (location.hash = link.hash),
        });
      };
      /** A key, the scrollbar or the back button takes over at once from a glide. */
      const letGo = () => {
        lenis.stop();
        lenis.start();
      };
      const hands = ["keydown", "pointerdown", "popstate"];
      for (const hand of hands) addEventListener(hand, letGo);
      document.addEventListener("click", onClick);
      end = () => {
        for (const hand of hands) removeEventListener(hand, letGo);
        document.removeEventListener("click", onClick);
        lenis.destroy();
      };
    });

    return () => {
      gone = true;
      end?.();
    };
  }, []);

  return null;
}
