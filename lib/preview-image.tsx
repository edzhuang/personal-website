import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };

/** A line of text on black, used as the link preview for every page. */
export async function previewImage(text: string) {
  const geist = await fetch(
    new URL(
      "https://cdn.jsdelivr.net/fontsource/fonts/geist-sans@latest/latin-500-normal.woff"
    )
  ).then((res) => res.arrayBuffer());

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0a0a",
          color: "#ededed",
          padding: 96,
          textAlign: "center",
          fontSize: 80,
          fontFamily: "Geist",
          fontWeight: 500,
          letterSpacing: "-0.025em",
        }}
      >
        {text}
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Geist",
          data: geist,
          style: "normal",
          weight: 500,
        },
      ],
    }
  );
}
