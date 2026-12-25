import {
  EXTENT_X,
  EXTENT_Y,
  createCamera,
  height,
  luminance,
} from "@/lib/landscape";
import { previewImage, size } from "@/lib/preview-image";

export { contentType, size } from "@/lib/preview-image";
export const alt = "eddie zhuang";

function landscape() {
  const project = createCamera(size.width, 480);
  const levels: string[] = Array(10).fill("");
  for (let y = -EXTENT_Y; y <= EXTENT_Y; y += 0.075) {
    for (let x = -EXTENT_X; x <= EXTENT_X; x += 0.06) {
      const h = height(x, y);
      const level = Math.round(luminance(x, y, h) * 10) - 1;
      const { sx, sy } = project(x, y, h);
      if (level < 0 || sx < 0 || sx > size.width) continue;
      levels[level] += `M${sx.toFixed(1)} ${(sy + 220).toFixed(1)}h1.5v1.5h-1.5z`;
    }
  }
  return levels
    .map((d, i) => `<path d="${d}" fill="#fff" opacity="${(i + 1) / 10}"/>`)
    .join("");
}

export default function Image() {
  return previewImage(landscape(), "eddie zhuang");
}
