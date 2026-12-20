"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Layer } from "@/content/profile";
import styles from "./Layers.module.css";

/** What each sheet of the model shows, drawn on a 100 by 100 plate. */
const drawings: Record<string, ReactNode> = {
  interface: <path d="M12 26h76M18 19h.1M24 19h.1M12 12h76v76H12zM22 38h34v18H22zM22 66h56M22 76h38M64 38h14v18H64z" />,
  state: <path d="M50 20a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM24 62a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM76 62a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM44 36 29 63M56 36l15 27M33 71h34" />,
  api: <path d="M14 34h60M62 22l12 12-12 12M86 66H26M38 54 26 66l12 12" />,
  services: <path d="M16 16h24v24H16zM60 16h24v24H60zM16 60h24v24H16zM60 60h24v24H60zM40 28h20M40 72h20M28 40v20M72 40v20" />,
  data: <path d="M14 18h72v64H14zM14 34h72M14 50h72M14 66h72M38 18v64" />,
  delivery: <path d="M50 14v50M30 44l20 20 20-20M16 84h68" />,
};

/**
 * The stack as a pile of sheets in 3D. The layer being read lifts out of the
 * pile in red. The sheets are CSS transforms, so nothing is loaded for them.
 */
export function Layers({ layers }: { layers: Layer[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const rows = [...list.current!.children];
    const passed = new Set<Element>();
    // A row counts once its top is above the middle of the screen, however far above,
    // so jumping down the page still lands on the right layer.
    const reading = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) passed.add(entry.target);
          else passed.delete(entry.target);
        }
        setActive(Math.max(0, passed.size - 1));
      },
      { rootMargin: "100000px 0px -50% 0px" },
    );
    rows.forEach((row) => reading.observe(row));
    return () => reading.disconnect();
  }, []);

  return (
    <div className={styles.layers}>
      <div className={styles.model} aria-hidden="true">
        <div className={styles.pile} style={{ "--count": layers.length } as CSSProperties}>
          {layers.map((layer, i) => (
            <svg
              key={layer.id}
              viewBox="0 0 100 100"
              className={styles.sheet}
              data-active={i === active || undefined}
              data-above={i < active || undefined}
              style={{ "--z": layers.length - 1 - i } as CSSProperties}
            >
              {drawings[layer.id]}
            </svg>
          ))}
        </div>
      </div>

      <ol ref={list} className={styles.list}>
        {layers.map((layer, i) => (
          <li key={layer.id} data-active={i === active || undefined}>
            <h3>{layer.name}</h3>
            <p translate="no">{layer.tools.join(", ")}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
