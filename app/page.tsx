import Link from "next/link";
import { figures } from "@/components/figures";
import { Landscape } from "@/components/landscape";
import { container, SiteFooter } from "@/components/site-chrome";
import { experiences, intro, links, projects } from "@/lib/data";

export default function Home() {
  return (
    <main className="relative isolate text-sm leading-6">
      <header className={`${container} pt-10 sm:pt-16`}>
        <p className="text-muted">cs @ mcmaster</p>
        <h1 className="text-[2rem] leading-10 font-medium tracking-[-0.02em]">
          eddie zhuang
        </h1>
        <div className="mt-4 h-px bg-rule" />
      </header>

      <Landscape className="landscape-mask pointer-events-none absolute inset-x-0 top-20 -z-10 h-[290px] w-full opacity-60 sm:top-24 sm:h-[400px]" />

      <div className={container}>
        <section aria-label="about" className="mt-60 sm:mt-80">
          <div className="h-px bg-rule" />
          <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
            <p className="max-w-[500px] pt-4 text-xl leading-8 text-pretty md:pt-1.5">
              {intro.map((part) =>
                typeof part === "string" ? (
                  part
                ) : (
                  <a
                    key={part.href}
                    href={part.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-(--faint) decoration-dotted decoration-2 underline-offset-[5px] transition-colors hover:decoration-accent"
                  >
                    {part.label}
                  </a>
                ),
              )}
            </p>
            <ul className="divide-y divide-rule border-t border-rule md:border-t-0">
              {links.map(({ label, handle, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(href.startsWith("http") && {
                      target: "_blank",
                      rel: "noopener noreferrer",
                    })}
                    className="group flex justify-between gap-4 py-3 transition-colors hover:text-accent"
                  >
                    {label}
                    <span className="text-muted transition-colors group-hover:text-accent">
                      {handle}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-20 sm:mt-28">
          <h2 className="text-[2rem] leading-10 font-medium tracking-[-0.02em]">
            experience
          </h2>
          <div className="mt-4">
            {experiences.map((exp) => (
              <div key={exp.company}>
                <div className="h-px bg-rule" />
                <div className="grid gap-x-8 gap-y-3 pt-4 pb-10 md:grid-cols-2">
                  <div>
                    <h3 className="text-xl leading-8">
                      <a
                        href={exp.companyHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-transparent decoration-1 underline-offset-4 transition-colors hover:decoration-accent"
                      >
                        {exp.company}
                      </a>
                    </h3>
                    <p className="text-muted">{exp.title}</p>
                  </div>
                  <div className="flex flex-col gap-1 md:pt-1">
                    <p className="text-muted">{exp.date}</p>
                    <p className="max-w-[52ch] text-pretty">{exp.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-20 sm:mt-28">
          <h2 className="text-[2rem] leading-10 font-medium tracking-[-0.02em]">
            projects
          </h2>
          <div className="mt-4 h-px bg-rule" />
          <div className="grid gap-px md:grid-cols-2">
            {projects.map((project) => {
              const Drawing = figures[project.figure];
              const external = !project.href.startsWith("/");
              return (
                <Link
                  key={project.name}
                  href={project.href}
                  {...(external && {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  })}
                  className="flex flex-col justify-between gap-x-8 gap-y-10 bg-surface p-6 transition-colors hover:bg-surface-hover focus-visible:-outline-offset-2 sm:flex-row md:flex-col lg:flex-row"
                >
                  <div className="sm:flex-1">
                    <h3 className="text-xl leading-8">{project.name}</h3>
                    <p className="mt-2 max-w-[44ch] text-pretty text-muted">
                      {project.description}
                    </p>
                  </div>
                  <div className="w-52 shrink-0 self-end">
                    <Drawing />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
