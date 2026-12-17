import type { Text } from "@/content/profile";

/**
 * Renders confirmed copy as-is. Unconfirmed copy renders as a clearly marked
 * placeholder so it can't ship unnoticed.
 */
export function TextOrTodo({ value }: { value: Text }) {
  if (typeof value === "string") return <>{value}</>;
  return (
    <mark
      style={{
        background: "repeating-linear-gradient(135deg, #f1d9a6 0 8px, #ecd096 8px 16px)",
        color: "#1d1618",
        padding: "0.1em 0.4em",
        borderRadius: 4,
        fontWeight: 600,
      }}
    >
      To confirm: {value.note}
    </mark>
  );
}
