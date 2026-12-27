import { ItemLink } from "@/components/item-link";
import { Webring } from "@/components/webring";
import {
  contact,
  intro,
  projects,
  type LinkedText,
} from "@/lib/data";
import { formatDate, getArticles } from "@/lib/writing";

function withLinks(text: LinkedText) {
  return text.map((part) =>
    typeof part === "string" ? (
      part
    ) : (
      <a
        key={part.href}
        href={part.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {part.label}
      </a>
    ),
  );
}

export default async function Home() {
  const articles = await getArticles();
  return (
    <main>
      <h1 className="font-semibold">eddie zhuang</h1>
      <p className="font-semibold text-muted">cs @ mcmaster</p>

      <section className="mt-16 md:mt-20">
        <h2 className="font-semibold">about</h2>
        <div className="prose mt-6">
          <p>{withLinks(intro)}</p>
          <p>{withLinks(contact)}</p>
        </div>
      </section>

      <section className="mt-16 md:mt-20">
        <h2 className="font-semibold">projects</h2>
        <div className="-mx-4 mt-3 -mb-3">
          {projects.map((project) => (
            <ItemLink key={project.name} href={project.href} className="block">
              <p>{project.name}</p>
              <p className="text-muted">{project.description}</p>
            </ItemLink>
          ))}
        </div>
      </section>

      <section className="mt-16 md:mt-20">
        <h2 className="font-semibold">writing</h2>
        <div className="-mx-4 mt-3 -mb-3">
          {articles.map(({ slug, title, date }) => (
            <ItemLink
              key={slug}
              href={`/${slug}`}
              className="grid sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-x-4"
            >
              <p>{title.toLowerCase()}</p>
              <p className="text-muted tabular-nums">
                {formatDate(date, {
                  month: "short",
                  year: "numeric",
                }).toLowerCase()}
              </p>
            </ItemLink>
          ))}
        </div>
      </section>

      <Webring />
    </main>
  );
}
