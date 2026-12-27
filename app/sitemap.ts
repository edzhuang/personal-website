import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/writing";

const SITE = "https://www.eddiezhuang.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles();
  return [
    { url: SITE, lastModified: new Date() },
    ...articles.map(({ slug, date }) => ({
      url: `${SITE}/${slug}`,
      lastModified: date,
    })),
  ];
}
