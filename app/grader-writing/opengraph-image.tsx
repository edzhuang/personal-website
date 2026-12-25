import { previewImage } from "@/lib/preview-image";
import { RING, ring, toPath } from "@/lib/ring";

export { contentType, size } from "@/lib/preview-image";
export const alt = "Training a model to write RL graders";

const colors = { dot: "#c8c8c8", accent: "#3d86ff" };

/** The project card's ring, scaled up and centred below the text. */
function graphic() {
  const paths = ring().map(
    ({ tone, size, dots }) =>
      `<path d="${toPath(dots)}" fill="none" stroke="${colors[tone]}" stroke-width="${size}" stroke-linecap="round"/>`,
  );
  const [scale, centerX, centerY] = [2.7, 600, 380];
  const x = centerX - (RING.width * scale) / 2;
  const y = centerY - (RING.height * scale) / 2;
  return `<g transform="translate(${x} ${y}) scale(${scale})">${paths.join("")}</g>`;
}

export default function Image() {
  return previewImage(graphic(), "grader-writing");
}
