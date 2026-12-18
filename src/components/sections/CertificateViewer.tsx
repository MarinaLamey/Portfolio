"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import type { CertificateImage } from "@/content/profile";
import styles from "./CertificateViewer.module.css";

/**
 * A button that opens the real certificate in a modal <dialog>: Escape, focus
 * trapping and focus return come from the browser. A click on the backdrop closes it.
 */
export function CertificateViewer({
  image,
  title,
  caption,
  children,
  className,
}: {
  image: CertificateImage;
  title: string;
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
        {children}
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={title}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className={styles.sheet}>
          <div className={styles.bar}>
            <p className={styles.title}>{title}</p>
            <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Close certificate">
              <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <Image
            className={styles.image}
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            sizes="(max-width: 1100px) 92vw, 1040px"
            quality={85}
          />
          {caption ? <div className={styles.caption}>{caption}</div> : null}
        </div>
      </dialog>
    </>
  );
}
