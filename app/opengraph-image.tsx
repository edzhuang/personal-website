import { ImageResponse } from "next/og";
import {
  EXTENT_X,
  EXTENT_Y,
  createCamera,
  height,
  luminance,
} from "@/lib/landscape";

export const alt = "eddie zhuang";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function landscape(width: number, heightPx: number) {
  const project = createCamera(width, heightPx, 0.1);
  const levels: string[] = Array(10).fill("");
  for (let y = -EXTENT_Y; y <= EXTENT_Y; y += 0.075) {
    for (let x = -EXTENT_X; x <= EXTENT_X; x += 0.06) {
      const h = height(x, y);
      const level = Math.round(luminance(x, y, h) * 10) - 1;
      const { sx, sy } = project(x, y, h);
      if (level < 0 || sx < 0 || sx > width) continue;
      levels[level] += `M${sx.toFixed(1)} ${sy.toFixed(1)}h1.5v1.5h-1.5z`;
    }
  }
  const dots = levels
    .map((d, i) => `<path d="${d}" fill="#fff" opacity="${(i + 1) / 10}"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${heightPx}">${dots}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export default async function Image() {
  const font = await fetch(
    "https://cdn.jsdelivr.net/fontsource/fonts/host-grotesk@latest/latin-500-normal.woff",
  ).then((res) => res.arrayBuffer());

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#000000",
          color: "#f5f5f5",
          fontFamily: "Host Grotesk",
          fontWeight: 500,
        }}
      >
        <img
          src={landscape(1200, 480)}
          width={1200}
          height={480}
          alt=""
          style={{ position: "absolute", left: 0, bottom: 0 }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "absolute",
            left: 72,
            top: 60,
          }}
        >
          <div style={{ fontSize: 28, color: "#949494" }}>cs @ mcmaster</div>
          <div style={{ fontSize: 76, letterSpacing: "-0.02em" }}>
            eddie zhuang
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Host Grotesk", data: font, style: "normal", weight: 500 },
      ],
    },
  );
}
