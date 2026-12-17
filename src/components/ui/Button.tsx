import type { AnchorHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: "solid" | "outline" | "quiet";
  tone?: "onDark" | "onLight";
  icon?: "arrow" | "download" | "external" | "down";
  children: ReactNode;
};

const paths: Record<NonNullable<Props["icon"]>, string> = {
  arrow: "M3 8h10M9 4l4 4-4 4",
  down: "M8 3v10M4 9l4 4 4-4",
  download: "M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10",
  external: "M6 3.5h6.5V10M12.5 3.5 4 12",
};

/** Links styled as buttons. Navigation always uses <a>, never a click handler. */
export function Button({ variant = "solid", tone = "onDark", icon, children, className, ...rest }: Props) {
  return (
    <a className={[styles.button, styles[variant], styles[tone], className].filter(Boolean).join(" ")} {...rest}>
      <span>{children}</span>
      {icon ? (
        <svg className={styles.icon} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d={paths[icon]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </a>
  );
}
