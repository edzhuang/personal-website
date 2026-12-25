import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The image shown when a page is shared: large text over an SVG graphic. */
export async function previewImage(graphic: string, text: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${size.height}">${graphic}</svg>`;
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`}
          {...size}
          alt=""
          style={{ position: "absolute", left: 0, top: 0 }}
        />
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 56,
            fontSize: 88,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          {text}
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
