"use client";

import { useRef, type ReactNode } from "react";
import styles from "./Sheet.module.css";

/**
 * A button that opens a modal sheet. It is a native <dialog>: Escape, focus
 * trapping and focus return come from the browser. Clicking outside closes it.
 */
export function Sheet({
  title,
  closeLabel = "Close",
  trigger,
  className,
  children,
}: {
  title: string;
  closeLabel?: string;
  trigger: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
        {trigger}
      </button>
      <dialog
        ref={dialog}
        className={`light ${styles.dialog}`}
        aria-label={title}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className={styles.sheet}>
          <div className={styles.bar}>
            <p className={styles.title}>{title}</p>
            <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label={closeLabel}>
              <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
