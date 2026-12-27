import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { formatDate, getArticle, getSlugs } from "@/lib/writing";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { title, description, date } = await getArticle(slug);
  return {
    title: `${title} | eddie zhuang`,
    description,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/${slug}`,
      publishedTime: date,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { title, date, Content } = await getArticle((await params).slug);
  return (
    <main>
      <header className="mt-16 md:mt-20">
        <h1 className="font-semibold text-balance">{title}</h1>
        <p className="text-muted">
          <time dateTime={date}>
            {formatDate(date, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </time>
        </p>
      </header>

      <article className="prose mt-10">
        <Content />
      </article>
    </main>
  );
}
