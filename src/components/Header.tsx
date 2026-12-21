"use client";

import { useEffect, useRef, useState } from "react";
import { nav, person } from "@/content/profile";
import { SoundToggle } from "./SoundToggle";
import styles from "./Header.module.css";

/**
 * Transparent over the opening, then a floating black bar (CSS scroll animation).
 * On phones the links live in a native popover, which brings Escape and
 * click-outside with it.
 */
export function Header() {
  const menu = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState<string | null>(null);

  // Marks the section that is in the middle of the screen.
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const name = (entry.target as HTMLElement).dataset.section!;
          if (entry.isIntersecting) setCurrent(name);
          else setCurrent((now) => (now === name ? null : now));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    document.querySelectorAll("[data-section]").forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <a href="#top" className={styles.wordmark} aria-label={`${person.name}, back to top`}>
          {person.shortName}
        </a>
        <nav aria-label="Sections" className={styles.nav}>
          {nav.map((item) => (
            <a key={item.id} href={`#${item.id}`} aria-current={current === item.id ? "location" : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className={styles.actions}>
          <SoundToggle />
          <button type="button" className={styles.toggle} popoverTarget="menu">
            Menu
          </button>
        </div>
      </div>

      <div ref={menu} id="menu" popover="auto" className={styles.menu}>
        <div className={styles.menuTop}>
          <span>{person.shortName}</span>
          <button type="button" popoverTarget="menu" popoverTargetAction="hide">
            Close
          </button>
        </div>
        <nav aria-label="Menu">
          {nav.map((item) => (
            <a key={item.id} href={`#${item.id}`} onClick={() => menu.current?.hidePopover()}>
              {item.label}
            </a>
          ))}
        </nav>
        <a href={person.cv} download className="btn solid">
          Download CV
        </a>
      </div>
    </header>
  );
}
