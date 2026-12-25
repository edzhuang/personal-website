import Link from "next/link";
import { figures } from "@/components/figures";
import { Landscape } from "@/components/landscape";
import { container, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { experiences, projects } from "@/lib/data";

export default function Home() {
  return (
    <main className="relative isolate text-sm leading-6">
      <SiteHeader home />

      <Landscape className="landscape-mask pointer-events-none absolute inset-x-0 top-36 -z-10 h-[290px] w-full opacity-0 transition-opacity duration-[2000ms] ease-out data-ready:opacity-60 sm:top-24 sm:h-[400px]" />

      <div className={container}>
        <section className="mt-52 sm:mt-64">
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
            {projects.map((project, index) => {
              const Drawing = figures[project.figure];
              const featured = index < 2;
              const external = !project.href.startsWith("/");
              return (
                <Link
                  key={project.name}
                  href={project.href}
                  {...(external && {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  })}
                  className={`flex flex-col justify-between gap-x-8 gap-y-10 bg-surface p-6 transition-colors hover:bg-surface-hover focus-visible:-outline-offset-2 ${
                    featured
                      ? "md:col-span-2 lg:flex-row"
                      : "sm:flex-row md:flex-col lg:flex-row"
                  }`}
                >
                  <div className={featured ? "lg:w-72 lg:shrink-0" : "sm:flex-1"}>
                    <h3 className="text-xl leading-8">{project.name}</h3>
                    <p className="mt-2 max-w-[44ch] text-pretty text-muted">
                      {project.description}
                    </p>
                  </div>
                  <div
                    className={
                      featured
                        ? "w-full lg:max-w-[600px] lg:self-center"
                        : "w-52 shrink-0 self-end"
                    }
                  >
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
