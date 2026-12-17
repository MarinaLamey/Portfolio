import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#171113", position: "relative" }}>
        <div
          style={{
            position: "absolute",
            left: 62,
            top: 34,
            width: 84,
            height: 84,
            borderRadius: 22,
            border: "8px solid #B08D57",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 34,
            top: 62,
            width: 84,
            height: 84,
            borderRadius: 22,
            background: "#5B1A24",
            border: "8px solid #EDE9E3",
          }}
        />
      </div>
    ),
    size,
  );
}
