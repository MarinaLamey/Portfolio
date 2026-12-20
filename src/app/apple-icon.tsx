import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const square = { position: "absolute", left: 48, top: 48, width: 84, height: 84, background: "#f0283c" } as const;

/** Two crossed squares: the eight-pointed star of the opening. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#000", position: "relative" }}>
        <div style={square} />
        <div style={{ ...square, transform: "rotate(45deg)" }} />
      </div>
    ),
    size,
  );
}
