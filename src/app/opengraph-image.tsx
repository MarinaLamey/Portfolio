import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { person } from "@/content/profile";

export const alt = `${person.name}, ${person.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const photo = await readFile(join(process.cwd(), "public", "images", "marina-portrait-v2.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#171113", color: "#EDE9E3" }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 56px 64px 72px",
            background: "linear-gradient(135deg, #171113 0%, #3A0F17 100%)",
          }}
        >
          <div style={{ display: "flex", fontSize: 26, color: "#B08D57", fontWeight: 600 }}>{person.title}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, lineHeight: 1.02, fontWeight: 600, letterSpacing: -2 }}>{person.name}</div>
            <div style={{ marginTop: 28, fontSize: 30, lineHeight: 1.35, color: "rgba(237,233,227,0.78)", maxWidth: 620 }}>
              Web products with React, Next.js and Node.js, and the services, data and caching behind them.
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "rgba(237,233,227,0.7)" }}>
            Next.js, NestJS, Kafka, PostgreSQL
          </div>
        </div>
        <div style={{ width: 430, height: "100%", display: "flex", padding: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            width={374}
            height={574}
            alt=""
            style={{ width: 374, height: 574, objectFit: "cover", borderRadius: 24 }}
          />
        </div>
      </div>
    ),
    size,
  );
}
