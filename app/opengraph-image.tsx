import { previewImage } from "@/lib/preview-image";

export const alt = "eddie zhuang";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return previewImage(alt);
}
