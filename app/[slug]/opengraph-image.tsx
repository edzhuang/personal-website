import { previewImage } from "@/lib/preview-image";
import { getArticle, getSlugs } from "@/lib/writing";

export const alt = "The article's title";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getSlugs().map((slug) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { title } = await getArticle((await params).slug);
  return previewImage(title);
}
