import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { ComponentType } from "react";

/** The block at the top of each file in content/. */
type Frontmatter = { title: string; description: string; date: string };

export type Article = Frontmatter & { slug: string; Content: ComponentType };

/** Every article's address, taken from its file name. */
export function getSlugs() {
  return readdirSync(join(process.cwd(), "content"))
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

export async function getArticle(slug: string): Promise<Article> {
  const { default: Content, frontmatter } = await import(
    `@/content/${slug}.mdx`
  );
  for (const field of ["title", "description", "date"]) {
    if (!frontmatter?.[field]) {
      throw new Error(`content/${slug}.mdx needs a ${field} at the top`);
    }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(frontmatter.date)) {
    throw new Error(`content/${slug}.mdx needs its date as YYYY-MM-DD`);
  }
  return { ...frontmatter, slug, Content };
}

/** Every article, newest first. */
export async function getArticles() {
  const articles = await Promise.all(getSlugs().map(getArticle));
  return articles.sort((a, b) => b.date.localeCompare(a.date));
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(date).toLocaleDateString("en-US", {
    ...options,
    timeZone: "UTC",
  });
}
