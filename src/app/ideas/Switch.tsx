import Link from "next/link";
import styles from "./switch.module.css";

/** Only for comparing the drafts. */
export function Switch({ now }: { now: 1 | 2 }) {
  return (
    <nav aria-label="Drafts" className={styles.switch}>
      {[1, 2].map((n) => (
        <Link key={n} href={`/ideas/${n}`} aria-current={n === now ? "page" : undefined} prefetch={false}>
          Idea {n}
        </Link>
      ))}
    </nav>
  );
}
