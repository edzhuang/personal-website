import { ImageResponse } from "next/og";
import { LINES, isRed, opacity, stagger, wave } from "@/components/fields/wave";

export const alt = "eddie zhuang, cs @ mcmaster";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The drawing from the top of the page, as an SVG. */
function drawing() {
  const paths = Array.from({ length: LINES }, (_, j) => {
    const v = j / (LINES - 1);
    const points = Array.from({ length: 121 }, (_, i) => {
      const y = 190 + wave(i / 120, v, 8) * 440;
      return `${i * 10} ${y.toFixed(1)}`;
    });
    const color = isRed(j) ? "#ff4a3d" : "#2f6dff";
    return `<path d="M${points.join("L")}" stroke="${color}" stroke-opacity="${opacity(v).toFixed(2)}" stroke-dashoffset="${(stagger(j) * 10).toFixed(1)}"/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" fill="none" stroke-width="1.3" stroke-dasharray="5 5"><mask id="m"><linearGradient id="g"><stop stop-color="#000"/><stop offset=".5" stop-color="#fff"/></linearGradient><rect width="1200" height="630" fill="url(#g)"/></mask><g mask="url(#m)">${paths.join("")}</g></svg>`;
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
          backgroundColor: "#000000",
          color: "#ffffff",
          fontSize: 76,
          lineHeight: 1.05,
          fontFamily: "Host Grotesk",
          letterSpacing: "-0.045em",
        }}
      >
        <img
          src={drawing()}
          alt=""
          width={1200}
          height={630}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <div style={{ position: "relative" }}>eddie zhuang</div>
        <div style={{ position: "relative", color: "#979ba3" }}>cs @ mcmaster</div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Host Grotesk", data: font, style: "normal", weight: 400 }],
    }
  );
}
