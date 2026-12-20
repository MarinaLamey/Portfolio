import Image from "next/image";
import type { ReactNode } from "react";
import type { CertificateImage } from "@/content/profile";
import { Sheet } from "./Sheet";
import styles from "./CertificateViewer.module.css";

/** Opens the real certificate. */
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
  return (
    <Sheet title={title} closeLabel="Close certificate" trigger={children} className={className}>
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
    </Sheet>
  );
}
