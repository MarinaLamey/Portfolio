"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { nav, person } from "@/content/profile";
import styles from "./SiteHeader.module.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function SiteHeader() {
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const highlightRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Track which section is in the middle of the viewport.
  useEffect(() => {
    const sections = nav
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    const hero = document.getElementById("top");
    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setActive(null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    if (hero) heroObserver.observe(hero);
    return () => {
      observer.disconnect();
      heroObserver.disconnect();
    };
  }, []);

  // Clip the highlighted copy of the list to the active item. Measuring happens
  // after layout, never during render; only clip-path changes, so it's cheap.
  useIsoLayoutEffect(() => {
    const list = listRef.current;
    const hl = highlightRef.current;
    if (!list || !hl) return;
    const update = () => {
      const link = active ? list.querySelector<HTMLElement>(`[data-id="${active}"]`) : null;
      if (!link) {
        hl.style.clipPath = `inset(0 50% 0 50% round 999px)`;
        hl.style.opacity = "0";
        return;
      }
      // Measure against the highlight layer itself so padding and borders can't skew it.
      const box = hl.getBoundingClientRect();
      const r = link.getBoundingClientRect();
      const left = Math.round(r.left - box.left);
      const right = Math.round(box.right - r.right);
      hl.style.opacity = "1";
      hl.style.clipPath = `inset(0 ${right}px 0 ${left}px round 999px)`;
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [active]);

  const openMenu = () => dialogRef.current?.showModal();
  const closeMenu = () => dialogRef.current?.close();

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href="#top" className={styles.mark} aria-label={`${person.name}, back to top`}>
          <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" className={styles.markIcon}>
            <rect x="9" y="4" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeOpacity="0.45" />
            <rect x="5" y="10" width="18" height="18" rx="5" fill="var(--c-oxblood)" stroke="currentColor" />
          </svg>
          <span className={styles.markText}>{person.shortName}</span>
        </a>

        <nav aria-label="Sections" className={styles.nav}>
          <div className={styles.pill}>
            <ul ref={listRef} className={styles.list}>
              {nav.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    data-id={item.id}
                    className={styles.link}
                    aria-current={active === item.id ? "location" : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <ul ref={highlightRef} className={`${styles.list} ${styles.highlight}`} aria-hidden="true">
              {nav.map((item) => (
                <li key={item.id}>
                  <span className={styles.link}>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <a className={styles.cv} href={person.cv} download>
          Download CV
        </a>

        <button type="button" className={styles.menuButton} onClick={openMenu} aria-haspopup="dialog">
          Menu
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.sheet}
        aria-label="Site menu"
        onClick={(e) => {
          // Clicking the backdrop (the dialog element itself) closes it.
          if (e.target === e.currentTarget) closeMenu();
        }}
      >
        <div className={styles.sheetInner}>
          <div className={styles.sheetTop}>
            <span className={styles.markText}>{person.shortName}</span>
            <button type="button" className={styles.close} onClick={closeMenu}>
              Close
            </button>
          </div>
          <ul className={styles.sheetList}>
            {nav.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={closeMenu}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className={styles.sheetFoot}>
            <a href={person.cv} download>
              Download CV
            </a>
            <a href={`mailto:${person.email}`}>{person.email}</a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
