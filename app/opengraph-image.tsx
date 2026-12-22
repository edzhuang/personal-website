import { ImageResponse } from "next/og";
import { COS, DEPTH, HALF, MID, SIN, loss } from "@/components/fields/surface";

export const alt = "eddie zhuang, cs @ mcmaster";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The hero's loss surface, frozen as an SVG. */
function surface() {
  const project = (x: number, z: number) => {
    const depth = 4.65 + x * SIN + (z - MID) * COS;
    const px = 640 + (890 * (x * COS - (z - MID) * SIN)) / depth;
    const py = 150 + (890 * (2.15 - loss(x, z, 4))) / depth;
    return `${px.toFixed(1)} ${py.toFixed(1)}`;
  };
  const lines = Array.from({ length: 64 }, (_, j) => {
    const z = (j / 63) * DEPTH;
    const points = Array.from({ length: 90 }, (_, i) => project(-HALF + (i / 89) * HALF * 2, z));
    const fade = Math.min(1, (MID - Math.abs(z - MID)) / 0.6 + 0.08);
    return `<path d="M${points.join("L")}" stroke="${j % 6 === 5 ? "#ff8297" : "#c4457d"}" stroke-opacity="${(fade * 0.9).toFixed(2)}"/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" fill="none" stroke-width="1.3" stroke-dasharray="5 5">${lines.join("")}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export default async function Image() {
  const font = await fetch(
    new URL(
      "https://cdn.jsdelivr.net/fontsource/fonts/host-grotesk@latest/latin-400-normal.woff"
    )
  ).then((res) => res.arrayBuffer());

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "56px 72px",
          backgroundColor: "#09090b",
          color: "#f4f4f5",
          fontSize: 92,
          lineHeight: 1.05,
          fontFamily: "Host Grotesk",
          letterSpacing: "-0.045em",
        }}
      >
        <img
          src={surface()}
          alt=""
          width={1200}
          height={630}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <div style={{ position: "relative" }}>eddie zhuang</div>
        <div style={{ position: "relative", color: "#9b9ea4" }}>cs @ mcmaster</div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Host Grotesk", data: font, style: "normal", weight: 400 }],
    }
  );
}
